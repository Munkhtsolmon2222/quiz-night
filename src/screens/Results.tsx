import { Band } from "../components/Band"
import { submissionText } from "../game"
import { formatNames, rankPlayers } from "../format"
import { expectedAnswer } from "../scoring"
import type { GameState } from "../types"

export function Results({ game, onAgain, onLobby }: { game: GameState; onAgain: () => void; onLobby: () => void }) {
  const ranked = rankPlayers(game.players)
  const leaders = ranked.filter((entry) => entry.place === 1)
  const headline = leaders.length === 1 ? `${leaders[0].player.name} яллаа` : `${formatNames(leaders.map((entry) => entry.player.name))} тэнцлээ`
  const topScore = leaders[0]?.player.score ?? 0
  const detail =
    leaders.length === 1 ? `${topScore}/${game.questions.length}` : `${topScore}/${game.questions.length} тус бүр`

  return (
    <div className="results">
      <Band kicker={game.quizTitle} title={headline} detail={detail} background="var(--gold)" />
      <div className="stage results-stage">
        <ol className="ranking">
          {ranked.map(({ player, place }) => (
            <li key={player.id} className={place === 1 ? "rank is-winner" : "rank"}>
              <span className="place">{place}</span>
              <span className="who">{player.name}</span>
              <span className="points">{player.score}</span>
            </li>
          ))}
        </ol>
        <details className="recap">
          <summary>Бүх хариултыг харах</summary>
          <ol>
            {game.history.map((record) => {
              const question = game.questions[record.questionIndex]
              const name = game.players.find((entry) => entry.id === record.playerId)?.name ?? "Тоглогч"
              if (!question) return null
              return (
                <li key={record.questionIndex}>
                  <span className={record.correct ? "tick good" : "tick bad"}>{record.correct ? "Зөв" : "Алдсан"}</span>
                  <span>
                    <strong>{name}.</strong> {question.prompt}{" "}
                    <span className="recap-answer">
                      Хариулт: {expectedAnswer(question)}.
                      {record.submission.kind === "text" || record.submission.kind === "choice"
                        ? ` Хэлсэн нь: ${submissionText(question, record.submission)}.`
                        : ""}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </details>
        <div className="actions">
          <button type="button" className="ghost" onClick={onLobby}>
            Лобби руу буцах
          </button>
          <button type="button" className="primary" autoFocus onClick={onAgain}>
            Дахин тоглох
          </button>
        </div>
      </div>
    </div>
  )
}
