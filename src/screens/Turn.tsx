import { useCallback, useEffect, useRef } from "react"
import { Band } from "../components/Band"
import { isLastQuestion, nextPlayer } from "../game"
import { playerColor, questionKind } from "../format"
import type { GameState, Player, Question } from "../types"
import { useCountdown } from "../useCountdown"

export function Turn({
  game,
  question,
  player,
  playerIndex,
  onReveal,
  onEnd,
}: {
  game: GameState
  question: Question
  player: Player
  playerIndex: number
  onReveal: () => void
  onEnd: () => void
}) {
  const revealed = useRef(false)
  const reveal = useCallback(() => {
    if (revealed.current) return
    revealed.current = true
    onReveal()
  }, [onReveal])
  const remainingMs = useCountdown(game.deadline, reveal)
  const totalMs = question.seconds * 1000
  const ratio = totalMs === 0 ? 0 : remainingMs / totalMs
  const seconds = Math.ceil(remainingMs / 1000)
  const urgent = seconds <= 5
  const last = isLastQuestion(game)
  const detail = last ? "Сүүлийн асуулт" : game.players.length > 1 ? `Дараагийнх: ${nextPlayer(game).name}` : undefined

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Enter" || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      reveal()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [reveal])

  return (
    <div className="turn">
      <Band
        kicker="Одоо хариулна"
        title={player.name}
        detail={detail}
        aside={`${game.questionIndex + 1}/${game.questions.length}`}
        background={playerColor(playerIndex)}
        onEnd={onEnd}
        timer={{ seconds, ratio, urgent }}
      />
      <div className="stage">
        <p className="stage-kicker">{questionKind(question)}</p>
        <h2 className="prompt">{question.prompt}</h2>
        {question.type === "mcq" && (
          <ul className="choices">
            {question.choices.map((choice, index) => (
              <li key={`${index}-${choice}`} className="choice">
                <span className="choice-key">{index + 1}</span>
                <span>{choice}</span>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="primary lock" onClick={reveal}>
          Хариу харах
        </button>
      </div>
    </div>
  )
}
