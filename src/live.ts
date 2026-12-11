export type LiveQuestion = {
  id: string
  type: "mcq" | "text"
  prompt: string
  choices?: string[]
  seconds: number
}

export type LivePlayer = {
  id: string
  name: string
  score: number
  place: number
}

export type LiveYou = {
  id: string
  name: string
  score: number
  answered: boolean
  lastPoints: number
  lastCorrect: boolean | null
}

export type LiveRoom = {
  code: string
  quizTitle: string
  phase: "lobby" | "question" | "reveal" | "results"
  questionIndex: number
  questionCount: number
  deadline: number | null
  answered: number
  playerCount: number
  players: LivePlayer[]
  joinUrl: string
  question: LiveQuestion | null
  correctIndex: number | null
  answerText: string | null
  you?: LiveYou
}

export const CHOICE_COLORS = ["#e21b3c", "#1368ce", "#d89e00", "#26890c"]
