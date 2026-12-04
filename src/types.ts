export type McqQuestion = {
  id: string
  type: "mcq"
  prompt: string
  choices: string[]
  answer: number
  seconds: number
}

export type TextQuestion = {
  id: string
  type: "text"
  prompt: string
  accept: string[]
  seconds: number
}

export type Question = McqQuestion | TextQuestion

export type Quiz = {
  id: string
  title: string
  blurb: string
  questions: Question[]
}

export type RosterPlayer = {
  id: string
  name: string
}

export type Player = RosterPlayer & {
  score: number
}

export type Submission =
  | { kind: "choice"; index: number }
  | { kind: "text"; value: string }
  | { kind: "timeout" }
  | { kind: "spoken" }

export type TurnRecord = {
  questionIndex: number
  playerId: string
  submission: Submission
  correct: boolean
}

export type Phase = "turn" | "reveal" | "results"

export type GameState = {
  quizTitle: string
  questions: Question[]
  players: Player[]
  questionIndex: number
  phase: Phase
  deadline: number | null
  submission: Submission | null
  correct: boolean
  judged: boolean
  history: TurnRecord[]
}

export type Persisted = {
  customQuizzes: Quiz[]
  roster: RosterPlayer[]
  selectedQuizId: string
  game: GameState | null
}
