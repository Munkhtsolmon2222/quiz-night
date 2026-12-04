import type { Question, Submission } from "./types"

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9\u0400-\u04ff\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function stripArticle(value: string): string {
  return value.replace(/^(a|an|the)\s+/, "")
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    let previous = i - 1
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const old = row[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + cost)
      previous = old
    }
  }
  return row[b.length]
}

function withinTypos(given: string, expected: string): boolean {
  const limit = expected.length > 8 ? 2 : expected.length > 4 ? 1 : 0
  if (limit === 0) return false
  if (Math.abs(given.length - expected.length) > limit) return false
  return levenshtein(given, expected) <= limit
}

function sameAnswer(given: string, expected: string): boolean {
  if (!expected) return false
  if (given === expected) return true
  if (given.replace(/ /g, "") === expected.replace(/ /g, "")) return true
  const looseGiven = stripArticle(given)
  const looseExpected = stripArticle(expected)
  if (looseGiven === looseExpected) return true
  if (looseGiven.replace(/ /g, "") === looseExpected.replace(/ /g, "")) return true
  return withinTypos(given, expected) || withinTypos(looseGiven, looseExpected)
}

// Short answers must match exactly, so "Ag" is not accepted for "Au".
// Longer answers allow a typo or two, and spacing and punctuation are ignored.
export function textMatches(input: string, accept: string[]): boolean {
  const given = normalize(input)
  if (!given) return false
  return accept.some((candidate) => sameAnswer(given, normalize(candidate)))
}

export function expectedAnswer(question: Question): string {
  if (question.type === "mcq") return question.choices[question.answer] ?? ""
  return question.accept[0] ?? ""
}

export function otherAccepted(question: Question): string[] {
  if (question.type !== "text") return []
  return question.accept.slice(1)
}

export function isCorrect(question: Question, submission: Submission): boolean {
  if (submission.kind === "timeout") return false
  if (question.type === "mcq") {
    return submission.kind === "choice" && submission.index === question.answer
  }
  if (submission.kind !== "text") return false
  return textMatches(submission.value, question.accept)
}
