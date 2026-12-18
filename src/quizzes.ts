import type { Question, Quiz } from "./types"
import { categoryMeta, fridayQuestions, questionsIn } from "./bank"

export const MIXED_QUIZ_ID = "mixed"
export const MIXED_SIZE = 100

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]
    copy[i] = copy[j]
    copy[j] = swap
  }
  return copy
}

export function mixedRound(): Question[] {
  const extras = new Set(
    shuffle(categoryMeta.map((category) => category.id)).slice(0, MIXED_SIZE % categoryMeta.length),
  )
  const base = Math.floor(MIXED_SIZE / categoryMeta.length)
  const picked = categoryMeta.flatMap((category) => {
    const take = base + (extras.has(category.id) ? 1 : 0)
    return shuffle(questionsIn(category.id)).slice(0, take)
  })
  return shuffle(picked).map((question, index) => ({ ...question, id: `mix-${index + 1}` }))
}

export function playableQuestions(quiz: Quiz): Question[] {
  return quiz.id === MIXED_QUIZ_ID ? mixedRound() : quiz.questions
}

export const builtInQuizzes: Quiz[] = [
  {
    id: "friday",
    title: "All categories",
    blurb: "The full mix. Six categories, 600 questions.",
    questions: fridayQuestions,
  },
  {
    id: MIXED_QUIZ_ID,
    title: "Mixed",
    blurb: "100 random questions from every category. A new mix each time you open a room.",
    questions: mixedRound(),
  },
  ...categoryMeta.map((category) => ({
    id: category.id,
    title: category.title,
    blurb: category.blurb,
    questions: questionsIn(category.id),
  })),
]

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function clampSeconds(value: unknown, fallback: number): number | null {
  if (value == null || value === "") return fallback
  const number = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(number)) return null
  return Math.max(5, Math.min(180, Math.round(number)))
}

function parseQuestion(value: unknown, index: number): { question: Question } | { error: string } {
  const label = `${index + 1}-р асуулт`
  const record = asRecord(value)
  if (!record) return { error: `${label} алга.` }
  const prompt = typeof record.prompt === "string" ? record.prompt.trim() : ""
  if (!prompt) return { error: `${label} текстгүй байна.` }
  if (prompt.length > 200) return { error: `${label} хэт урт. 200 тэмдэгтээс богино байг.` }

  const type =
    record.type === "mcq" || record.type === "text"
      ? record.type
      : Array.isArray(record.choices)
        ? "mcq"
        : Array.isArray(record.accept)
          ? "text"
          : null
  if (!type) return { error: `${label}-ийн төрөл "mcq" эсвэл "text" байх ёстой.` }

  const seconds = clampSeconds(record.seconds, type === "mcq" ? 20 : 30)
  if (seconds == null) return { error: `${label}-ийн секунд тоо биш байна.` }
  const id = typeof record.id === "string" && record.id ? record.id : `q-${index + 1}`

  if (type === "mcq") {
    if (!Array.isArray(record.choices)) return { error: `${label}-д сонголтын жагсаалт хэрэгтэй.` }
    const choices = record.choices
      .filter((choice): choice is string => typeof choice === "string")
      .map((choice) => choice.trim())
      .filter(Boolean)
    if (choices.length < 2) return { error: `${label}-д дор хаяж хоёр сонголт хэрэгтэй.` }
    if (choices.length > 6) return { error: `${label}-д хамгийн ихдээ зургаан сонголт байна.` }
    if (choices.some((choice) => choice.length > 80)) return { error: `${label}-ийн нэг сонголт хэт урт.` }
    let answer = -1
    if (typeof record.answer === "number" && Number.isInteger(record.answer)) answer = record.answer
    if (typeof record.answer === "string") {
      const wanted = record.answer.trim().toLowerCase()
      answer = choices.findIndex((choice) => choice.toLowerCase() === wanted)
    }
    if (answer < 0 || answer >= choices.length) return { error: `${label}-ийн хариулт аль нэг сонголттой таарах ёстой.` }
    return { question: { id, type: "mcq", prompt, choices, answer, seconds } }
  }

  if (!Array.isArray(record.accept)) return { error: `${label}-д зөвшөөрөгдөх хариултын жагсаалт хэрэгтэй.` }
  const accept = record.accept
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean)
  if (accept.length === 0) return { error: `${label}-д дор хаяж нэг зөв хариулт хэрэгтэй.` }
  if (accept.some((entry) => entry.length > 80)) return { error: `${label}-ийн нэг зөв хариулт хэт урт.` }
  return { question: { id, type: "text", prompt, accept, seconds } }
}

export function parseQuiz(input: unknown): { quiz: Quiz } | { error: string } {
  let value = input
  if (typeof input === "string") {
    try {
      value = JSON.parse(input.replace(/^\uFEFF/, ""))
    } catch {
      return { error: "Энэ JSON биш байна." }
    }
  }
  const record = asRecord(value)
  if (!record) return { error: "Асуултын файл хоосон байна." }
  const title = typeof record.title === "string" ? record.title.trim() : ""
  if (!title) return { error: "Асуултад гарчиг хэрэгтэй." }
  if (title.length > 60) return { error: "Гарчиг 60 тэмдэгтээс богино байг." }
  if (!Array.isArray(record.questions) || record.questions.length === 0) {
    return { error: "Дор хаяж нэг асуулт хэрэгтэй." }
  }
  if (record.questions.length > 200) return { error: "Асуулт хамгийн ихдээ 200 байж болно." }
  const questions: Question[] = []
  for (let index = 0; index < record.questions.length; index++) {
    const result = parseQuestion(record.questions[index], index)
    if ("error" in result) return result
    questions.push(result.question)
  }
  const blurb = typeof record.blurb === "string" ? record.blurb.trim().slice(0, 160) : ""
  const id = typeof record.id === "string" && record.id ? record.id : crypto.randomUUID()
  return { quiz: { id, title, blurb, questions } }
}

export function importQuiz(text: string): { quiz: Quiz } | { error: string } {
  const result = parseQuiz(text)
  if ("error" in result) return result
  return {
    quiz: {
      ...result.quiz,
      id: crypto.randomUUID(),
      questions: result.quiz.questions.map((question) => ({ ...question, id: crypto.randomUUID() })),
    },
  }
}

export function exportQuiz(quiz: Quiz): string {
  return JSON.stringify(
    {
      title: quiz.title,
      blurb: quiz.blurb,
      questions: quiz.questions.map((question) =>
        question.type === "mcq"
          ? {
              type: question.type,
              prompt: question.prompt,
              choices: question.choices,
              answer: question.answer,
              seconds: question.seconds,
            }
          : {
              type: question.type,
              prompt: question.prompt,
              accept: question.accept,
              seconds: question.seconds,
            },
      ),
    },
    null,
    2,
  )
}

export function duplicateQuiz(quiz: Quiz): Quiz {
  const copy = structuredClone(quiz)
  copy.id = crypto.randomUUID()
  copy.title = `${quiz.title} хуулбар`.slice(0, 60)
  copy.questions = copy.questions.map((question) => ({ ...question, id: crypto.randomUUID() }))
  return copy
}

export function blankQuiz(): Quiz {
  return {
    id: crypto.randomUUID(),
    title: "Нэргүй асуулт",
    blurb: "",
    questions: [],
  }
}
