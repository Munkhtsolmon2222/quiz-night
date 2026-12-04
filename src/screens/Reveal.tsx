import { useEffect } from "react"
import { Band } from "../components/Band"
import { isLastQuestion, nextPlayer } from "../game"
import { expectedAnswer, otherAccepted } from "../scoring"
import { playerColor } from "../format"
import type { GameState, Player, Question } from "../types"

export function Reveal({
  game,
  question,
  player,
  playerIndex,
  onJudge,
  onNext,
  onEnd,
}: {
  game: GameState
  question: Question
  player: Player
  playerIndex: number
  onJudge: (correct: boolean) => void
  onNext: () => void
  onEnd: () => void
}) {
  const last = isLastQuestion(game)
  const title = game.judged ? (game.correct ? "Зөв" : "Буруу") : "Хариу"
  const detail = !game.judged
    ? "Чанга хэлсэн хариулт зөв үү?"
    : game.correct
      ? `${player.name} оноо авлаа. Нийт: ${player.score}.`
      : `${player.name} оноо аваагүй. Нийт: ${player.score}.`
  const extras = otherAccepted(question)
  const background = !game.judged ? playerColor(playerIndex) : game.correct ? "var(--good-band)" : "var(--bad-band)"

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!game.judged || event.key !== "Enter" || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      onNext()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [game.judged, onNext])

  return (
    <div className="reveal">
      <Band
        kicker={player.name}
        title={title}
        detail={detail}
        aside={`${game.questionIndex + 1}/${game.questions.length}`}
        background={background}
        onEnd={onEnd}
      />
      <div className="stage">
        <h2 className="prompt">{question.prompt}</h2>
        <p className="answer-label">Хариулт</p>
        <p className="answer">{expectedAnswer(question)}</p>
        {extras.length > 0 && <p className="hint">Мөн зөв: {extras.join(", ")}</p>}
        {question.type === "mcq" && (
          <ul className="review">
            {question.choices.map((choice, index) => {
              const isAnswer = index === question.answer
              return (
                <li key={`${index}-${choice}`} className={isAnswer ? "is-answer" : ""}>
                  <span>{choice}</span>
                  {isAnswer && <span className="mark">Хариулт</span>}
                </li>
              )
            })}
          </ul>
        )}
        <div className="actions">
          <button type="button" className={game.judged && game.correct ? "good" : "ghost"} onClick={() => onJudge(true)}>
            Зөв
          </button>
          <button type="button" className={game.judged && !game.correct ? "danger" : "ghost"} onClick={() => onJudge(false)}>
            Буруу
          </button>
          {game.judged && (
            <button type="button" className="primary" autoFocus onClick={onNext}>
              {last ? "Оноог харах" : `Дараагийнх: ${nextPlayer(game).name}`}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
