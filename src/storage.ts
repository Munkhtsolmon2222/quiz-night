import type { GameState, Persisted, Player, Question, Quiz, RosterPlayer, Submission, TurnRecord } from "./types"
import { builtInQuizzes } from "./quizzes"

const KEY = "quiz-night-v1"

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function isQuestion(value: unknown): value is Question {
  const record = asRecord(value)
  if (!record) return false
  if (typeof record.id !== "string" || !record.id) return false
  if (typeof record.prompt !== "string" || !record.prompt.trim()) return false
  if (typeof record.seconds !== "number" || !Number.isFinite(record.seconds) || record.seconds < 1) return false
  if (record.type === "mcq") {
    if (!Array.isArray(record.choices) || record.choices.length < 2 || record.choices.length > 6) return false
    if (!record.choices.every((choice) => typeof choice === "string" && choice.trim())) return false
    return typeof record.answer === "number" && record.answer >= 0 && record.answer < record.choices.length
  }
  if (record.type === "text") {
    return (
      Array.isArray(record.accept) &&
      record.accept.length > 0 &&
      record.accept.every((entry) => typeof entry === "string" && entry.trim())
    )
  }
  return false
}

function asQuiz(value: unknown): Quiz | null {
  const record = asRecord(value)
  if (!record || typeof record.id !== "string" || typeof record.title !== "string" || !Array.isArray(record.questions)) {
    return null
  }
  const title = record.title.trim() || "Нэргүй асуулт"
  return {
    id: record.id,
    title,
    blurb: typeof record.blurb === "string" ? record.blurb : "",
    questions: record.questions.filter(isQuestion),
  }
}

function asRoster(value: unknown): RosterPlayer | null {
  const record = asRecord(value)
  if (!record || typeof record.id !== "string" || typeof record.name !== "string") return null
  const name = record.name.trim().replace(/\s+/g, " ")
  if (!name || name.length > 24) return null
  return { id: record.id, name }
}

function isSubmission(value: unknown): value is Submission {
  const record = asRecord(value)
  if (!record) return false
  if (record.kind === "timeout" || record.kind === "spoken") return true
  if (record.kind === "choice") return typeof record.index === "number"
  if (record.kind === "text") return typeof record.value === "string"
  return false
}

function asHistory(value: unknown): TurnRecord[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    const record = asRecord(entry)
    if (!record || typeof record.questionIndex !== "number" || typeof record.playerId !== "string") return []
    if (typeof record.correct !== "boolean" || !isSubmission(record.submission)) return []
    return [
      {
        questionIndex: record.questionIndex,
        playerId: record.playerId,
        submission: record.submission,
        correct: record.correct,
      },
    ]
  })
}

function asGame(value: unknown): GameState | null {
  const record = asRecord(value)
  if (!record) return null
  if (record.phase !== "turn" && record.phase !== "reveal" && record.phase !== "results") return null
  if (typeof record.quizTitle !== "string" || !Array.isArray(record.players) || !Array.isArray(record.questions)) {
    return null
  }
  const questions = record.questions.filter(isQuestion)
  if (questions.length === 0 || questions.length !== record.questions.length) return null
  const players: Player[] = []
  for (const entry of record.players) {
    const roster = asRoster(entry)
    const scoreRecord = asRecord(entry)
    if (!roster || !scoreRecord || typeof scoreRecord.score !== "number" || !Number.isFinite(scoreRecord.score)) {
      return null
    }
    players.push({ ...roster, score: Math.max(0, Math.round(scoreRecord.score)) })
  }
  if (players.length === 0 || new Set(players.map((player) => player.id)).size !== players.length) return null
  if (typeof record.questionIndex !== "number" || !Number.isInteger(record.questionIndex)) return null

  let questionIndex = record.questionIndex
  if (record.phase === "results") questionIndex = Math.min(Math.max(questionIndex, 0), questions.length - 1)
  else if (questionIndex < 0 || questionIndex >= questions.length) return null

  const deadline =
    record.phase === "turn"
      ? typeof record.deadline === "number" && Number.isFinite(record.deadline)
        ? record.deadline
        : Date.now() + questions[questionIndex].seconds * 1000
      : null

  return {
    quizTitle: record.quizTitle,
    questions,
    players,
    questionIndex,
    phase: record.phase,
    deadline,
    submission: record.phase === "turn" ? null : isSubmission(record.submission) ? record.submission : { kind: "spoken" },
    correct: record.correct === true,
    judged: record.phase === "turn" ? false : record.judged !== false,
    history: asHistory(record.history),
  }
}

function defaultPersisted(): Persisted {
  return {
    customQuizzes: [],
    roster: [],
    selectedQuizId: builtInQuizzes[0].id,
    game: null,
  }
}

function sanitize(value: unknown): Persisted {
  const record = asRecord(value)
  if (!record) return defaultPersisted()
  const used = new Set(builtInQuizzes.map((quiz) => quiz.id))
  const customQuizzes: Quiz[] = []
  if (Array.isArray(record.customQuizzes)) {
    for (const entry of record.customQuizzes) {
      const quiz = asQuiz(entry)
      if (!quiz) continue
      if (used.has(quiz.id)) quiz.id = crypto.randomUUID()
      used.add(quiz.id)
      customQuizzes.push(quiz)
    }
  }
  const seen = new Set<string>()
  const roster: RosterPlayer[] = []
  if (Array.isArray(record.roster)) {
    for (const entry of record.roster) {
      const player = asRoster(entry)
      if (!player) continue
      const key = player.name.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      roster.push(player)
      if (roster.length === 16) break
    }
  }
  const selectedQuizId =
    typeof record.selectedQuizId === "string" && used.has(record.selectedQuizId)
      ? record.selectedQuizId
      : builtInQuizzes[0].id
  return {
    customQuizzes,
    roster,
    selectedQuizId,
    game: asGame(record.game),
  }
}

export function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultPersisted()
    return sanitize(JSON.parse(raw) as unknown)
  } catch {
    return defaultPersisted()
  }
}

export function save(data: Persisted): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // Private mode or a full disk should not interrupt the round.
  }
}
