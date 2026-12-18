import type { Quiz } from "../types"
import { quizMeta } from "../format"
import { builtInQuizzes } from "../quizzes"

const builtInIds = new Set(builtInQuizzes.map((quiz) => quiz.id))

export function HostLobby({
  quizzes,
  selectedQuizId,
  busy,
  error,
  onSelectQuiz,
  onOpenRoom,
  onEdit,
}: {
  quizzes: Quiz[]
  selectedQuizId: string
  busy: boolean
  error: string
  onSelectQuiz: (id: string) => void
  onOpenRoom: (quiz: Quiz) => void
  onEdit: () => void
}) {
  const selected = quizzes.find((quiz) => quiz.id === selectedQuizId) ?? quizzes[0]
  const blocked = busy || !selected || selected.questions.length === 0

  return (
    <div className="lobby">
      <header className="hero">
        <p className="kicker">Live on phones</p>
        <h1>Quiz Night</h1>
        <p className="lede">
          Open a room on this screen. Everyone else scans the QR and answers on their phone.
        </p>
      </header>
      <div className="lobby-grid host-lobby-grid">
        <section className="panel" aria-labelledby="quiz-heading">
          <h2 id="quiz-heading">Pick a category</h2>
          <p className="summary">
            {selected
              ? selected.id === "mixed"
                ? `Mixed: ${selected.questions.length} random questions from every category. A new mix each time you open a room.`
                : `${selected.title}: ${selected.questions.length} questions. Players join after you open the room.`
              : "Pick a category."}
          </p>
          <button
            type="button"
            className="primary start"
            disabled={blocked}
            onClick={() => selected && !blocked && onOpenRoom(selected)}
          >
            {busy ? "Opening room…" : "Open room"}
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="quiz-list" role="listbox" aria-label="Categories">
            {quizzes.map((quiz) => {
              const pressed = quiz.id === selected?.id
              const builtIn = builtInIds.has(quiz.id)
              return (
                <button
                  key={quiz.id}
                  type="button"
                  className="quiz-card"
                  role="option"
                  aria-selected={pressed}
                  onClick={() => onSelectQuiz(quiz.id)}
                >
                  <span className="quiz-card-top">
                    <strong>{quiz.title}</strong>
                    <span className="tag">{builtIn ? "Ready to play" : "Yours"}</span>
                  </span>
                  <span className="quiz-card-meta">{quizMeta(quiz)}</span>
                  {quiz.blurb && <span className="quiz-card-blurb">{quiz.blurb}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="text-link" onClick={onEdit}>
            Prepare a quiz
          </button>
        </section>
      </div>
    </div>
  )
}
