import { useEffect, useMemo, useState, type CSSProperties } from "react"
import QRCode from "qrcode"
import { CHOICE_COLORS, type LiveRoom } from "../live"
import { useCountdown } from "../useCountdown"

export function HostLive({
  room,
  onStart,
  onNext,
  onEnd,
}: {
  room: LiveRoom
  onStart: () => void
  onNext: () => void
  onEnd: () => void
}) {
  const [qr, setQr] = useState("")
  const remainingMs = useCountdown(room.phase === "question" ? room.deadline : null, () => {})
  const seconds = Math.ceil(remainingMs / 1000)
  const totalMs = (room.question?.seconds ?? 1) * 1000
  const ratio = room.phase === "question" ? remainingMs / totalMs : 0

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(room.joinUrl, {
      margin: 1,
      width: 360,
      color: { dark: "#1a1408", light: "#f6f1e7" },
    }).then((url) => {
      if (!cancelled) setQr(url)
    })
    return () => {
      cancelled = true
    }
  }, [room.joinUrl])

  const podium = useMemo(() => room.players.slice(0, 5), [room.players])

  if (room.phase === "lobby") {
    return (
      <div className="live-host lobby-phase">
        <header className="live-top">
          <div>
            <p className="kicker">Join on your phone</p>
            <h1>{room.quizTitle}</h1>
            <p className="lede">Scan the code or open the link and enter PIN {room.code}.</p>
          </div>
          <button type="button" className="ghost" onClick={onEnd}>
            Close room
          </button>
        </header>
        <div className="live-join-grid">
          <div className="qr-panel panel">
            {qr ? <img className="qr" src={qr} alt={`QR code for room ${room.code}`} /> : <div className="qr-skeleton" />}
            <p className="pin">{room.code}</p>
            <p className="hint join-url">{room.joinUrl}</p>
          </div>
          <div className="panel players-panel">
            <h2>{room.playerCount} joined</h2>
            {room.players.length === 0 ? (
              <p className="empty">Waiting for the first phone…</p>
            ) : (
              <ul className="joined-list">
                {room.players.map((player) => (
                  <li key={player.id}>{player.name}</li>
                ))}
              </ul>
            )}
            <button type="button" className="primary start" disabled={room.playerCount === 0} onClick={onStart}>
              Start quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (room.phase === "results") {
    return (
      <div className="live-host">
        <header className="live-band results-band">
          <p className="kicker">{room.quizTitle}</p>
          <h1>Final scores</h1>
        </header>
        <ol className="live-ranking">
          {room.players.map((player) => (
            <li key={player.id} className={player.place === 1 ? "is-winner" : undefined}>
              <span className="place">{player.place}</span>
              <span className="who">{player.name}</span>
              <span className="points">{player.score}</span>
            </li>
          ))}
        </ol>
        <div className="actions">
          <button type="button" className="primary" onClick={onEnd}>
            Back to lobby
          </button>
        </div>
      </div>
    )
  }

  const question = room.question
  return (
    <div className="live-host">
      <header className="live-band">
        <div className="live-band-top">
          <span className="brand">Quiz Night</span>
          <span>
            {room.questionIndex + 1}/{room.questionCount}
          </span>
          <button type="button" className="band-end" onClick={onEnd}>
            End
          </button>
        </div>
        {room.phase === "question" && (
          <div className="live-timer">
            <strong>{Math.max(0, seconds)}</strong>
            <span>sec</span>
          </div>
        )}
        {room.phase === "reveal" && <p className="kicker">Answer</p>}
      </header>
      {room.phase === "question" && (
        <div className="track live-track">
          <div className="fill" style={{ transform: `scaleX(${Math.max(0, ratio)})` }} />
        </div>
      )}
      <div className="live-stage">
        <h2 className="prompt">{question?.prompt}</h2>
        {question?.choices && (
          <ul className="live-choices">
            {question.choices.map((choice, index) => {
              const revealed = room.phase === "reveal"
              const isAnswer = revealed && room.correctIndex === index
              return (
                <li
                  key={`${index}-${choice}`}
                  className={isAnswer ? "is-answer" : revealed ? "is-dim" : undefined}
                  style={{ "--choice": CHOICE_COLORS[index % CHOICE_COLORS.length] } as CSSProperties}
                >
                  <span className="choice-swatch">{String.fromCharCode(65 + index)}</span>
                  <span>{choice}</span>
                </li>
              )
            })}
          </ul>
        )}
        {room.phase === "question" && (
          <p className="summary">
            {room.answered}/{room.playerCount} answered
          </p>
        )}
        {room.phase === "reveal" && (
          <>
            <ol className="live-podium">
              {podium.map((player) => (
                <li key={player.id}>
                  <span>{player.name}</span>
                  <strong>{player.score}</strong>
                </li>
              ))}
            </ol>
            <button type="button" className="primary" onClick={onNext}>
              {room.questionIndex + 1 >= room.questionCount ? "Show final scores" : "Next question"}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
