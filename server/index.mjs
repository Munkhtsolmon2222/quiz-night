import express from "express"
import { createServer } from "node:http"
import { Server } from "socket.io"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const MAX_PLAYERS = 40

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: true, methods: ["GET", "POST"] },
})

const rooms = new Map()

function lanAddresses() {
  const nets = os.networkInterfaces()
  const list = []
  for (const entries of Object.values(nets)) {
    if (!entries) continue
    for (const entry of entries) {
      if (entry.family === "IPv4" && !entry.internal) list.push(entry.address)
    }
  }
  return list
}

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 4; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)]
  if (rooms.has(code)) return makeCode()
  return code
}

function publicQuestion(question) {
  if (question.type === "mcq") {
    return {
      id: question.id,
      type: "mcq",
      prompt: question.prompt,
      choices: question.choices,
      seconds: question.seconds,
    }
  }
  return {
    id: question.id,
    type: "text",
    prompt: question.prompt,
    seconds: question.seconds,
  }
}

function rankedPlayers(players) {
  return [...players]
    .sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt)
    .map((player, index) => ({
      id: player.id,
      name: player.name,
      score: player.score,
      place: index + 1,
    }))
}

function roomSnapshot(room, role) {
  const question = room.questions[room.questionIndex] ?? null
  const answered = room.answers.size
  const base = {
    code: room.code,
    quizTitle: room.quizTitle,
    phase: room.phase,
    questionIndex: room.questionIndex,
    questionCount: room.questions.length,
    deadline: room.deadline,
    answered,
    playerCount: room.players.length,
    players: rankedPlayers(room.players),
    joinUrl: room.joinUrl,
  }

  if (room.phase === "lobby") {
    return {
      ...base,
      question: null,
      correctIndex: null,
      answerText: null,
    }
  }

  if (!question) {
    return { ...base, question: null, correctIndex: null, answerText: null }
  }

  const viewQuestion = publicQuestion(question)
  if (room.phase === "question") {
    return {
      ...base,
      question: viewQuestion,
      correctIndex: null,
      answerText: null,
    }
  }

  const isHost = role === "host"
  const showAnswer = isHost && (room.phase === "reveal" || room.phase === "results")
  const correctIndex = showAnswer && question.type === "mcq" ? question.answer : null
  const answerText = showAnswer
    ? question.type === "mcq"
      ? (question.choices[question.answer] ?? "")
      : (question.accept?.[0] ?? "")
    : null

  return {
    ...base,
    question: viewQuestion,
    correctIndex,
    answerText,
  }
}

function emitRoom(room) {
  const host = roomSnapshot(room, "host")
  const player = roomSnapshot(room, "player")
  if (room.hostSocketId) io.to(room.hostSocketId).emit("room", host)
  for (const entry of room.players) {
    if (!entry.socketId) continue
    const mine = room.answers.get(entry.id) ?? null
    io.to(entry.socketId).emit("room", {
      ...player,
      you: {
        id: entry.id,
        name: entry.name,
        score: entry.score,
        answered: Boolean(mine),
        lastPoints: entry.lastPoints ?? 0,
        lastCorrect: entry.lastCorrect ?? null,
      },
    })
  }
}

function scoreAnswer(correct, answeredAt, deadline, seconds) {
  if (!correct) return 0
  const total = Math.max(1, seconds * 1000)
  const remaining = Math.max(0, deadline - answeredAt)
  return Math.round(500 + 500 * (remaining / total))
}

function clearTimer(room) {
  if (room.timer) {
    clearTimeout(room.timer)
    room.timer = null
  }
}

function startQuestion(room) {
  clearTimer(room)
  const question = room.questions[room.questionIndex]
  if (!question) {
    room.phase = "results"
    room.deadline = null
    emitRoom(room)
    return
  }
  room.phase = "question"
  room.answers = new Map()
  for (const player of room.players) {
    player.lastPoints = 0
    player.lastCorrect = null
  }
  room.deadline = Date.now() + question.seconds * 1000
  room.timer = setTimeout(() => revealQuestion(room), question.seconds * 1000 + 50)
  emitRoom(room)
}

function revealQuestion(room) {
  if (room.phase !== "question") return
  clearTimer(room)
  const question = room.questions[room.questionIndex]
  room.phase = "reveal"
  room.deadline = null

  if (question?.type === "mcq") {
    for (const player of room.players) {
      const answer = room.answers.get(player.id)
      if (!answer) {
        player.lastCorrect = false
        player.lastPoints = 0
        continue
      }
      const correct = answer.index === question.answer
      const points = scoreAnswer(correct, answer.at, answer.deadline, question.seconds)
      player.lastCorrect = correct
      player.lastPoints = points
      if (correct) player.score += points
    }
  }

  emitRoom(room)
}

function destroyRoom(code) {
  const room = rooms.get(code)
  if (!room) return
  clearTimer(room)
  rooms.delete(code)
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, lan: lanAddresses() })
})

const dist = path.join(__dirname, "..", "dist")
app.use(express.static(dist))
app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next()
  if (req.path.startsWith("/socket.io") || req.path.startsWith("/api")) return next()
  res.sendFile(path.join(dist, "index.html"), (err) => {
    if (err) next()
  })
})

io.on("connection", (socket) => {
  socket.data.role = null
  socket.data.code = null
  socket.data.playerId = null

  socket.on("host:create", (payload, ack) => {
    const quizTitle = typeof payload?.quizTitle === "string" ? payload.quizTitle.trim() : ""
    const questions = Array.isArray(payload?.questions) ? payload.questions : []
    if (!quizTitle || questions.length === 0) {
      ack?.({ error: "Pick a quiz with questions." })
      return
    }
    const clean = questions
      .filter((question) => question && typeof question.prompt === "string")
      .map((question, index) => {
        if (question.type === "text") {
          return {
            id: question.id || `q${index + 1}`,
            type: "text",
            prompt: question.prompt,
            accept: Array.isArray(question.accept) ? question.accept : [],
            seconds: Math.max(5, Math.min(180, Number(question.seconds) || 30)),
          }
        }
        const choices = Array.isArray(question.choices) ? question.choices.filter((c) => typeof c === "string") : []
        return {
          id: question.id || `q${index + 1}`,
          type: "mcq",
          prompt: question.prompt,
          choices,
          answer: Number(question.answer) || 0,
          seconds: Math.max(5, Math.min(180, Number(question.seconds) || 30)),
        }
      })
      .filter((question) => question.type === "mcq" && question.choices.length >= 2)

    if (clean.length === 0) {
      ack?.({ error: "This quiz needs multiple-choice questions for live play." })
      return
    }

    if (socket.data.code) destroyRoom(socket.data.code)

    const code = makeCode()
    let origin =
      typeof payload?.origin === "string" && /^https?:\/\//.test(payload.origin)
        ? payload.origin.replace(/\/$/, "")
        : `http://${lanAddresses()[0] || "localhost"}:${PORT}`
    try {
      const url = new URL(origin)
      const lan = lanAddresses()[0]
      if (lan && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) {
        url.hostname = lan
        origin = url.origin
      }
    } catch {
      // keep origin as provided
    }
    const joinUrl = `${origin}/join/${code}`
    const room = {
      code,
      hostSocketId: socket.id,
      quizTitle,
      questions: clean,
      players: [],
      phase: "lobby",
      questionIndex: 0,
      deadline: null,
      answers: new Map(),
      timer: null,
      joinUrl,
      createdAt: Date.now(),
    }
    rooms.set(code, room)
    socket.join(code)
    socket.data.role = "host"
    socket.data.code = code
    ack?.({ ok: true, code, joinUrl, lan: lanAddresses() })
    emitRoom(room)
  })

  socket.on("host:start", () => {
    const room = rooms.get(socket.data.code)
    if (!room || socket.data.role !== "host" || room.hostSocketId !== socket.id) return
    if (room.phase !== "lobby") return
    if (room.players.length === 0) {
      socket.emit("error-message", "Wait for at least one player to join.")
      return
    }
    room.questionIndex = 0
    startQuestion(room)
  })

  socket.on("host:next", () => {
    const room = rooms.get(socket.data.code)
    if (!room || socket.data.role !== "host" || room.hostSocketId !== socket.id) return
    if (room.phase !== "reveal") return
    const next = room.questionIndex + 1
    if (next >= room.questions.length) {
      room.phase = "results"
      room.deadline = null
      emitRoom(room)
      return
    }
    room.questionIndex = next
    startQuestion(room)
  })

  socket.on("host:end", () => {
    const room = rooms.get(socket.data.code)
    if (!room || socket.data.role !== "host" || room.hostSocketId !== socket.id) return
    io.to(room.code).emit("room-ended")
    destroyRoom(room.code)
  })

  socket.on("player:join", (payload, ack) => {
    const code = String(payload?.code || "")
      .trim()
      .toUpperCase()
    const name = String(payload?.name || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 24)
    const room = rooms.get(code)
    if (!room) {
      ack?.({ error: "Room not found. Check the code." })
      return
    }
    if (room.phase !== "lobby") {
      ack?.({ error: "This round already started." })
      return
    }
    if (!name) {
      ack?.({ error: "Enter your name." })
      return
    }
    if (room.players.some((player) => player.name.toLowerCase() === name.toLowerCase())) {
      ack?.({ error: "That name is taken." })
      return
    }
    if (room.players.length >= MAX_PLAYERS) {
      ack?.({ error: "This room is full." })
      return
    }

    const player = {
      id: crypto.randomUUID(),
      name,
      score: 0,
      socketId: socket.id,
      joinedAt: Date.now(),
      lastPoints: 0,
      lastCorrect: null,
    }
    room.players.push(player)
    socket.join(code)
    socket.data.role = "player"
    socket.data.code = code
    socket.data.playerId = player.id
    ack?.({ ok: true, playerId: player.id })
    emitRoom(room)
  })

  socket.on("player:answer", (payload) => {
    const room = rooms.get(socket.data.code)
    if (!room || socket.data.role !== "player" || room.phase !== "question") return
    const playerId = socket.data.playerId
    if (!playerId || room.answers.has(playerId)) return
    const question = room.questions[room.questionIndex]
    if (!question || question.type !== "mcq") return
    const index = Number(payload?.index)
    if (!Number.isInteger(index) || index < 0 || index >= question.choices.length) return
    room.answers.set(playerId, {
      index,
      at: Date.now(),
      deadline: room.deadline,
    })
    emitRoom(room)
    if (room.answers.size >= room.players.length) revealQuestion(room)
  })

  socket.on("disconnect", () => {
    const code = socket.data.code
    if (!code) return
    const room = rooms.get(code)
    if (!room) return

    if (socket.data.role === "host" && room.hostSocketId === socket.id) {
      io.to(code).emit("room-ended")
      destroyRoom(code)
      return
    }

    if (socket.data.role === "player") {
      const player = room.players.find((entry) => entry.id === socket.data.playerId)
      if (player) player.socketId = null
      if (room.phase === "lobby") {
        room.players = room.players.filter((entry) => entry.id !== socket.data.playerId)
      }
      emitRoom(room)
    }
  })
})

httpServer.listen(PORT, "0.0.0.0", () => {
  const lans = lanAddresses()
  console.log(`Quiz Night live on http://localhost:${PORT}`)
  for (const ip of lans) console.log(`  phones: http://${ip}:${PORT}`)
})
