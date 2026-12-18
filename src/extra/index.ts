import { artsRaw } from "./arts"
import { cultureRaw } from "./culture"
import { geographyRaw } from "./geography"
import { mathRaw } from "./math"
import { scienceRaw } from "./science"
import { settle } from "./shape"
import { technologyRaw } from "./technology"

export const extraQuestions = [
  ...scienceRaw,
  ...geographyRaw,
  ...technologyRaw,
  ...artsRaw,
  ...mathRaw,
  ...cultureRaw,
].map(settle)

export type { ExtraQuestion, QuizCategoryId } from "./shape"
