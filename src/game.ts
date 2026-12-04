import type { GameState, Question, Quiz, RosterPlayer, Submission } from "./types"

export type Action =
  | { type: "reveal" }
  | { type: "judge"; correct: boolean }
  | { type: "next" }
  | { type: "play-again" }

export function currentPlayer(game: GameState) {
  return game.players[game.questionIndex % game.players.length]
}

export function nextPlayer(game: GameState) {
  return game.players[(game.questionIndex + 1) % game.players.length]
}

export function startGame(quiz: Quiz, roster: RosterPlayer[]): GameState {
  const questions = structuredClone(quiz.questions)
  return {
    quizTitle: quiz.title,
    questions,
    players: roster.map((player) => ({ id: player.id, name: player.name, score: 0 })),
    questionIndex: 0,
    phase: "turn",
    deadline: Date.now() + questions[0].seconds * 1000,
    submission: null,
    correct: false,
    judged: false,
    history: [],
  }
}

function revealAnswer(game: GameState): GameState {
  if (game.phase !== "turn") return game
  return {
    ...game,
    phase: "reveal",
    deadline: null,
    submission: { kind: "spoken" },
    correct: false,
    judged: false,
  }
}

function applyVerdict(game: GameState, correct: boolean): GameState {
  if (game.phase !== "reveal") return game
  if (game.judged && correct === game.correct) return game
  const player = currentPlayer(game)
  const delta = game.judged ? (correct ? 1 : -1) : correct ? 1 : 0
  const record = {
    questionIndex: game.questionIndex,
    playerId: player.id,
    submission: { kind: "spoken" } as Submission,
    correct,
  }
  return {
    ...game,
    correct,
    judged: true,
    players: game.players.map((entry) =>
      entry.id === player.id ? { ...entry, score: Math.max(0, entry.score + delta) } : entry,
    ),
    history: game.judged
      ? game.history.map((entry) => (entry.questionIndex === game.questionIndex ? record : entry))
      : [...game.history, record],
  }
}

export function reduce(game: GameState, action: Action): GameState {
  switch (action.type) {
    case "reveal":
      return revealAnswer(game)
    case "judge":
      return applyVerdict(game, action.correct)
    case "next": {
      if (game.phase !== "reveal" || !game.judged) return game
      const nextIndex = game.questionIndex + 1
      if (nextIndex >= game.questions.length) {
        return { ...game, phase: "results", deadline: null }
      }
      return {
        ...game,
        phase: "turn",
        questionIndex: nextIndex,
        deadline: Date.now() + game.questions[nextIndex].seconds * 1000,
        submission: null,
        correct: false,
        judged: false,
      }
    }
    case "play-again": {
      if (game.phase !== "results" || game.questions.length === 0) return game
      return {
        ...game,
        players: game.players.map((player) => ({ ...player, score: 0 })),
        questionIndex: 0,
        phase: "turn",
        deadline: Date.now() + game.questions[0].seconds * 1000,
        submission: null,
        correct: false,
        judged: false,
        history: [],
      }
    }
    default:
      return game
  }
}

export function isLastQuestion(game: GameState): boolean {
  return game.questionIndex >= game.questions.length - 1
}

export function submissionText(question: Question, submission: Submission | null): string {
  if (!submission || submission.kind === "timeout" || submission.kind === "spoken") return "Цаг дууссан"
  if (submission.kind === "text") return submission.value
  return question.type === "mcq" ? (question.choices[submission.index] ?? "—") : "—"
}
