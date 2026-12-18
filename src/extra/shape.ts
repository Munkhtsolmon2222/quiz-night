export type QuizCategoryId = "science" | "geography" | "technology" | "arts" | "math" | "culture"

export type RawQuestion = {
  category: QuizCategoryId
  prompt: string
  correct: string
  wrong: [string, string, string]
}

export type ExtraQuestion = {
  category: QuizCategoryId
  prompt: string
  choices: string[]
  answer: number
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Stable shuffle so the right answer is not always the first choice. */
export function settle(question: RawQuestion): ExtraQuestion {
  const choices = [question.correct, ...question.wrong]
  let state = hash(question.prompt) || 1
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    const swap = choices[i]
    choices[i] = choices[j]
    choices[j] = swap
  }
  return {
    category: question.category,
    prompt: question.prompt,
    choices,
    answer: choices.indexOf(question.correct),
  }
}

export function pack(
  category: QuizCategoryId,
  rows: Array<[string, string, string, string, string]>,
): RawQuestion[] {
  return rows.map(([prompt, correct, a, b, c]) => ({
    category,
    prompt,
    correct,
    wrong: [a, b, c],
  }))
}
