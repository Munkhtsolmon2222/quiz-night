import type { Player } from "../types"
import { playerColor } from "../format"

export function ScoreStrip({ players, currentId }: { players: Player[]; currentId: string | null }) {
  return (
    <div className="scorebar">
      <ol className="pills">
        {players.map((player, index) => {
          const current = player.id === currentId
          return (
            <li key={player.id} className={current ? "pill is-current" : "pill"} aria-current={current ? "true" : undefined}>
              <span className="dot" style={{ background: playerColor(index) }} />
              <span className="pill-name">{player.name}</span>
              <span className="pill-score">{player.score}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
