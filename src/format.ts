import type { Player, Question, Quiz } from "./types"

const PLAYER_COLORS = [
  "#f0b429",
  "#79c7ff",
  "#ff8fa3",
  "#8ee7b0",
  "#c9b6ff",
  "#ffb07c",
  "#7eefe0",
  "#e7e37a",
  "#ffd0e8",
  "#b7d4ff",
]

export function playerColor(index: number): string {
  return PLAYER_COLORS[index % PLAYER_COLORS.length]
}

export function turnsLabel(questionCount: number, playerCount: number): string {
  if (playerCount <= 0 || questionCount <= 0) return ""
  const base = Math.floor(questionCount / playerCount)
  const extra = questionCount % playerCount
  const noun = (count: number) => `${count} turn${count === 1 ? "" : "s"}`
  if (playerCount === 1) return noun(questionCount)
  if (extra === 0) return `${noun(base)} each`
  return `${base} or ${base + 1} turns each`
}

export function startSummary(names: string[], questionCount: number): string {
  if (names.length === 0) return "Add the people in the room."
  if (questionCount === 0) return "This quiz has no questions yet."
  const turns = turnsLabel(questionCount, names.length)
  if (names.length === 1) return `${names[0]} answers every question. ${turns}.`
  return `${names[0]} goes first. ${turns}.`
}

export function formatNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ""
  if (names.length === 2) return `${names[0]} ба ${names[1]}`
  return `${names.slice(0, -1).join(", ")} ба ${names[names.length - 1]}`
}

export function quizMeta(quiz: Quiz): string {
  const mcq = quiz.questions.filter((question) => question.type === "mcq").length
  const written = quiz.questions.length - mcq
  const count = `${quiz.questions.length} question${quiz.questions.length === 1 ? "" : "s"}`
  if (mcq > 0 && written > 0) return `${count} · ${mcq} multiple choice, ${written} written`
  if (mcq > 0) return `${count} · multiple choice`
  if (written > 0) return `${count} · written answers`
  return "No questions yet"
}

export function questionKind(question: Question): string {
  return question.type === "mcq" ? "Сонголттой" : "Бичгээр"
}

export function rankPlayers(players: Player[]): { player: Player; place: number }[] {
  const sorted = players
    .map((player, index) => ({ player, index }))
    .sort((a, b) => b.player.score - a.player.score || a.index - b.index)
  let place = 1
  return sorted.map((entry, index) => {
    if (index > 0 && entry.player.score < sorted[index - 1].player.score) place = index + 1
    return { player: entry.player, place }
  })
}
