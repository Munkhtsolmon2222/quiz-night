import { useState } from "react"
import type { Quiz, RosterPlayer } from "../types"
import { quizMeta, startSummary } from "../format"

const MAX_PLAYERS = 16

export function Lobby({
  roster,
  quizzes,
  selectedQuizId,
  onRoster,
  onSelectQuiz,
  onStart,
  onEdit,
}: {
  roster: RosterPlayer[]
  quizzes: Quiz[]
  selectedQuizId: string
  onRoster: (roster: RosterPlayer[]) => void
  onSelectQuiz: (id: string) => void
  onStart: (quiz: Quiz) => void
  onEdit: () => void
}) {
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const selected = quizzes.find((quiz) => quiz.id === selectedQuizId) ?? quizzes[0]
  const summary = startSummary(
    roster.map((player) => player.name),
    selected?.questions.length ?? 0,
  )
  const blocked = roster.length === 0 || !selected || selected.questions.length === 0

  function addPlayer() {
    const trimmed = name.trim().replace(/\s+/g, " ")
    if (!trimmed) return
    if (trimmed.length > 24) {
      setError("Use a shorter name, up to 24 characters.")
      return
    }
    if (roster.some((player) => player.name.toLowerCase() === trimmed.toLowerCase())) {
      setError(`${trimmed} is already on the list.`)
      return
    }
    if (roster.length >= MAX_PLAYERS) {
      setError("This screen fits 16 players.")
      return
    }
    onRoster([...roster, { id: crypto.randomUUID(), name: trimmed }])
    setName("")
    setError("")
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= roster.length) return
    const next = [...roster]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onRoster(next)
  }

  return (
    <div className="lobby">
      <header className="hero">
        <p className="kicker">The screen runs the round</p>
        <h1>Quiz Night</h1>
        <p className="lede">
          Add everyone playing. Each turn puts one name on screen. They say the answer out loud.
        </p>
      </header>
      <div className="lobby-grid">
        <section className="panel" aria-labelledby="players-heading">
          <h2 id="players-heading">Who's playing</h2>
          <p className="hint">Top of the list goes first. Turns rotate in this order.</p>
          <form
            className="add-row"
            onSubmit={(event) => {
              event.preventDefault()
              addPlayer()
            }}
          >
            <label className="grow" htmlFor="player-name">
              <span className="sr-only">Player name</span>
              <input
                id="player-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setError("")
                }}
                placeholder="Add a name"
                maxLength={24}
                autoComplete="off"
                autoFocus
              />
            </label>
            <button type="submit" className="primary">
              Add
            </button>
          </form>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {roster.length === 0 ? (
            <p className="empty">Names show up here. Pass the laptop when a name is called.</p>
          ) : (
            <ol className="roster">
              {roster.map((player, index) => (
                <li key={player.id} className="player-row">
                  <span className="order">{index + 1}</span>
                  <span className="player-name">{player.name}</span>
                  <span className="row-actions">
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${player.name} up`}>
                      Up
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === roster.length - 1}
                      aria-label={`Move ${player.name} down`}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      onClick={() => onRoster(roster.filter((entry) => entry.id !== player.id))}
                      aria-label={`Remove ${player.name}`}
                    >
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="panel" aria-labelledby="quiz-heading">
          <h2 id="quiz-heading">Tonight's quiz</h2>
          <p className="summary" id="start-summary">
            {summary}
          </p>
          <button
            type="button"
            className="primary start"
            disabled={blocked}
            aria-describedby="start-summary"
            onClick={() => selected && !blocked && onStart(selected)}
          >
            Start the quiz
          </button>
          <div className="quiz-list" role="listbox" aria-label="Quizzes">
            {quizzes.map((quiz) => {
              const pressed = quiz.id === selected?.id
              const builtIn = quiz.id === "friday"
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
