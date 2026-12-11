import { CHOICE_COLORS, type LiveRoom } from "../live"
import { useCountdown } from "../useCountdown"

export function PlayerLive({
  room,
  onAnswer,
}: {
  room: LiveRoom
  onAnswer: (index: number) => void
}) {
  const you = room.you
  const remainingMs = useCountdown(room.phase === "question" ? room.deadline : null, () => {})
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000))

  if (room.phase === "lobby") {
    return (
      <div className="player-shell center">
        <p className="kicker">{room.code}</p>
        <h1>{you?.name}</h1>
        <p className="lede">Хүлээгээрэй. Удахгүй эхэлнэ.</p>
        <p className="summary">{room.playerCount} хүн орсон</p>
      </div>
    )
  }

  if (room.phase === "results") {
    const place = room.players.find((player) => player.id === you?.id)?.place
    return (
      <div className="player-shell center">
        <p className="kicker">Дүн</p>
        <h1>{place ? `${place}-р байр` : "Дууслаа"}</h1>
        <p className="lede">{you?.score ?? 0} оноо</p>
        <ol className="player-ranking">
          {room.players.slice(0, 8).map((player) => (
            <li key={player.id} className={player.id === you?.id ? "is-you" : undefined}>
              <span>
                {player.place}. {player.name}
              </span>
              <strong>{player.score}</strong>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  if (room.phase === "reveal") {
    const correct = you?.lastCorrect
    return (
      <div className={`player-shell center reveal-flash ${correct ? "is-good" : "is-bad"}`}>
        <p className="kicker">{correct ? "Зөв" : "Буруу"}</p>
        <h1>{correct ? `+${you?.lastPoints ?? 0}` : "0"}</h1>
        <p className="lede">Нийт: {you?.score ?? 0}</p>
        {room.answerText && <p className="hint">Хариулт: {room.answerText}</p>}
      </div>
    )
  }

  const choices = room.question?.choices ?? []
  const locked = Boolean(you?.answered)

  return (
    <div className="player-shell play">
      <div className="player-top">
        <span>
          {room.questionIndex + 1}/{room.questionCount}
        </span>
        <strong className="player-clock">{seconds}</strong>
        <span>{you?.score ?? 0}</span>
      </div>
      <p className="player-prompt">{room.question?.prompt}</p>
      {locked ? (
        <p className="lede center-copy">Хариулт илгээгдлээ. Хүлээ.</p>
      ) : (
        <div className="player-choices">
          {choices.map((choice, index) => (
            <button
              key={`${index}-${choice}`}
              type="button"
              className="player-choice"
              style={{ background: CHOICE_COLORS[index % CHOICE_COLORS.length] }}
              onClick={() => onAnswer(index)}
            >
              <span className="choice-letter">{String.fromCharCode(65 + index)}</span>
              <span>{choice}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
