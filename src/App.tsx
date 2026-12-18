import { useCallback, useEffect, useMemo, useState } from "react"
import { builtInQuizzes, playableQuestions } from "./quizzes"
import { load, save } from "./storage"
import { getSocket } from "./socket"
import { useRoom } from "./useRoom"
import { Editor } from "./screens/Editor"
import { HostLobby } from "./screens/HostLobby"
import { HostLive } from "./screens/HostLive"
import { PlayerJoin } from "./screens/PlayerJoin"
import { PlayerLive } from "./screens/PlayerLive"
import type { Quiz } from "./types"

function joinCodeFromPath(): string | null {
  const match = window.location.pathname.match(/^\/join\/?([A-Za-z0-9]*)\/?$/)
  if (!match) return null
  return (match[1] || "").toUpperCase()
}

function isJoinPath() {
  return window.location.pathname.startsWith("/join")
}

export function App() {
  const joinMode = isJoinPath()
  const initialCode = joinCodeFromPath() || ""
  const [data, setData] = useState(() => load())
  const [editor, setEditor] = useState(false)
  const [busy, setBusy] = useState(false)
  const [hostError, setHostError] = useState("")
  const [joinError, setJoinError] = useState("")
  const [joined, setJoined] = useState(false)
  const { room, ended, error, setError, setRoom, setEnded } = useRoom()

  useEffect(() => {
    save({ ...data, game: null, roster: [] })
  }, [data])

  useEffect(() => {
    if (joinMode) {
      document.documentElement.lang = "mn"
      document.title = "Нэгдэх · Асуултын үдэш"
      return
    }
    if (editor) {
      document.documentElement.lang = "mn"
      document.title = "Асуулт бэлдэх · Асуултын үдэш"
      return
    }
    document.documentElement.lang = "en"
    document.title = room ? `${room.code} · Quiz Night` : "Quiz Night"
  }, [joinMode, editor, room])

  useEffect(() => {
    if (error) {
      if (joinMode) setJoinError(error)
      else setHostError(error)
      setError("")
    }
  }, [error, joinMode, setError])

  const quizzes = useMemo(() => [...builtInQuizzes, ...data.customQuizzes], [data.customQuizzes])

  const openRoom = useCallback((quiz: Quiz) => {
    setBusy(true)
    setHostError("")
    const socket = getSocket()

    const fail = (message: string) => {
      setBusy(false)
      setHostError(message)
    }

    const create = () => {
      const timer = window.setTimeout(() => {
        fail("Could not reach the live server. Deploy with Node (Railway/Render), not static hosting.")
      }, 8000)
      socket
        .timeout(8000)
        .emit(
          "host:create",
          {
            quizTitle: quiz.title,
            questions: playableQuestions(quiz),
            origin: window.location.origin,
          },
          (err: Error | null, response?: { ok?: boolean; error?: string }) => {
            window.clearTimeout(timer)
            setBusy(false)
            if (err) {
              fail("Could not reach the live server. Deploy with Node (Railway/Render), not static hosting.")
              return
            }
            if (response?.error) setHostError(response.error)
          },
        )
    }

    if (socket.connected) create()
    else {
      const onConnect = () => {
        socket.off("connect_error", onError)
        create()
      }
      const onError = () => {
        socket.off("connect", onConnect)
        fail("Could not reach the live server. Deploy with Node (Railway/Render), not static hosting.")
      }
      socket.once("connect", onConnect)
      socket.once("connect_error", onError)
      socket.connect()
    }
  }, [])

  const joinRoom = useCallback((code: string, name: string) => {
    setBusy(true)
    setJoinError("")
    const socket = getSocket()
    socket.emit("player:join", { code, name }, (response: { ok?: boolean; error?: string }) => {
      setBusy(false)
      if (response?.error) {
        setJoinError(response.error)
        return
      }
      setJoined(true)
      const clean = code.trim().toUpperCase()
      if (window.location.pathname !== `/join/${clean}`) {
        window.history.replaceState(null, "", `/join/${clean}`)
      }
    })
  }, [])

  const leaveHost = useCallback(() => {
    getSocket().emit("host:end")
    setRoom(null)
    setEnded(false)
    setHostError("")
  }, [setRoom, setEnded])

  if (joinMode) {
    if (ended) {
      return (
        <div className="player-shell center">
          <h1>Өрөө хаагдлаа</h1>
          <p className="lede">Дахин QR уншуулаад ор.</p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              setEnded(false)
              setJoined(false)
              setRoom(null)
            }}
          >
            Дахин оролдох
          </button>
        </div>
      )
    }
    if (room && joined) {
      return (
        <PlayerLive
          room={room}
          onAnswer={(index) => getSocket().emit("player:answer", { index })}
        />
      )
    }
    return (
      <PlayerJoin
        initialCode={initialCode}
        busy={busy}
        error={joinError}
        onJoin={joinRoom}
      />
    )
  }

  if (editor) {
    return (
      <Editor
        quizzes={data.customQuizzes}
        onChange={(customQuizzes) =>
          setData((current) => {
            const known = new Set([...builtInQuizzes.map((quiz) => quiz.id), ...customQuizzes.map((quiz) => quiz.id)])
            return {
              ...current,
              customQuizzes,
              selectedQuizId: known.has(current.selectedQuizId) ? current.selectedQuizId : builtInQuizzes[0].id,
            }
          })
        }
        onUse={(id) => {
          setData((current) => ({ ...current, selectedQuizId: id }))
          setEditor(false)
        }}
        onBack={() => setEditor(false)}
      />
    )
  }

  if (room && !joinMode) {
    return (
      <HostLive
        room={room}
        onStart={() => getSocket().emit("host:start")}
        onNext={() => getSocket().emit("host:next")}
        onEnd={leaveHost}
      />
    )
  }

  return (
    <HostLobby
      quizzes={quizzes}
      selectedQuizId={data.selectedQuizId}
      busy={busy}
      error={hostError}
      onSelectQuiz={(selectedQuizId) => setData((current) => ({ ...current, selectedQuizId }))}
      onOpenRoom={openRoom}
      onEdit={() => setEditor(true)}
    />
  )
}
