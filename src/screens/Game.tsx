import { useCallback, useState } from "react"
import { ScoreStrip } from "../components/ScoreStrip"
import { currentPlayer, type Action } from "../game"
import { Results } from "./Results"
import { Reveal } from "./Reveal"
import { Turn } from "./Turn"
import type { GameState } from "../types"

export function GameView({
  game,
  dispatch,
  onQuit,
}: {
  game: GameState
  dispatch: (action: Action) => void
  onQuit: () => void
}) {
  const [confirmEnd, setConfirmEnd] = useState(false)
  const player = currentPlayer(game)
  const playerIndex = game.players.findIndex((entry) => entry.id === player.id)
  const question = game.questions[game.questionIndex]
  const onReveal = useCallback(() => dispatch({ type: "reveal" }), [dispatch])
  const onJudge = useCallback((correct: boolean) => dispatch({ type: "judge", correct }), [dispatch])
  const onNext = useCallback(() => dispatch({ type: "next" }), [dispatch])
  const onAgain = useCallback(() => dispatch({ type: "play-again" }), [dispatch])

  return (
    <div className="play">
      {game.phase === "turn" && question && (
        <Turn
          key={game.questionIndex}
          game={game}
          question={question}
          player={player}
          playerIndex={playerIndex}
          onReveal={onReveal}
          onEnd={() => setConfirmEnd(true)}
        />
      )}
      {game.phase === "reveal" && question && (
        <Reveal
          key={game.questionIndex}
          game={game}
          question={question}
          player={player}
          playerIndex={playerIndex}
          onJudge={onJudge}
          onNext={onNext}
          onEnd={() => setConfirmEnd(true)}
        />
      )}
      {game.phase === "results" && <Results game={game} onAgain={onAgain} onLobby={onQuit} />}
      {game.phase !== "results" && <ScoreStrip players={game.players} currentId={player.id} />}
      {confirmEnd && (
        <div className="dialog-back">
          <div className="dialog" role="alertdialog" aria-labelledby="end-title" aria-describedby="end-copy">
            <h2 id="end-title">Энэ тоглоомыг дуусгах уу?</h2>
            <p id="end-copy">Энэ үеийн оноо арилна. Тоглогчдын нэрс үлдэнэ.</p>
            <div className="actions">
              <button type="button" className="primary" autoFocus onClick={() => setConfirmEnd(false)}>
                Үргэлжлүүлэх
              </button>
              <button type="button" className="danger" onClick={onQuit}>
                Дуусгах
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
