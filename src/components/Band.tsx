import type { CSSProperties } from "react"

type Timer = {
  seconds: number
  ratio: number
  urgent: boolean
}

export function Band({
  kicker,
  title,
  detail,
  aside,
  timer,
  background,
  onEnd,
}: {
  kicker: string
  title: string
  detail?: string
  aside?: string
  timer?: Timer
  background: string
  onEnd?: () => void
}) {
  return (
    <header className="band" style={{ background, color: "var(--ink)" }}>
      <div className="band-inner">
        <div className="band-top">
          <span className="brand">Асуултын үдэш</span>
          <span className="band-tools">
            {aside && <span>{aside}</span>}
            {onEnd && (
              <button type="button" className="band-end" onClick={onEnd}>
                Дуусгах
              </button>
            )}
          </span>
        </div>
        <div className="band-main">
          <div>
            <p className="kicker">{kicker}</p>
            <h1>{title}</h1>
            {detail && <p className="detail">{detail}</p>}
          </div>
          {timer && (
            <p className={timer.urgent ? "clock urgent" : "clock"}>
              <span role="timer">{timer.seconds}</span>
              <span className="clock-label">сек</span>
            </p>
          )}
        </div>
      </div>
      {timer && (
        <div className="track" aria-hidden="true">
          <div
            className={timer.urgent ? "fill urgent" : "fill"}
            style={{ "--remain": timer.ratio } as CSSProperties}
          />
        </div>
      )}
    </header>
  )
}
