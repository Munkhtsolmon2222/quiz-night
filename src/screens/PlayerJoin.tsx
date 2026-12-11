import { useState } from "react"

export function PlayerJoin({
  initialCode,
  busy,
  error,
  onJoin,
}: {
  initialCode: string
  busy: boolean
  error: string
  onJoin: (code: string, name: string) => void
}) {
  const [code, setCode] = useState(initialCode)
  const [name, setName] = useState("")

  return (
    <div className="player-shell">
      <header className="player-hero">
        <p className="kicker">Асуултын үдэш</p>
        <h1>Нэгдэх</h1>
        <p className="lede">Нэрээ бичээд өрөөнд ор.</p>
      </header>
      <form
        className="panel player-form"
        onSubmit={(event) => {
          event.preventDefault()
          onJoin(code, name)
        }}
      >
        <label className="field">
          PIN
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            maxLength={6}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            placeholder="ABCD"
          />
        </label>
        <label className="field">
          Таны нэр
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={24}
            autoComplete="nickname"
            autoFocus
            placeholder="Нэр"
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary start" disabled={busy || !code.trim() || !name.trim()}>
          {busy ? "Орж байна…" : "Орох"}
        </button>
      </form>
    </div>
  )
}
