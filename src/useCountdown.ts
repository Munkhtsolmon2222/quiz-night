import { useEffect, useRef, useState } from "react"

export function useCountdown(deadline: number | null, onTimeout: () => void): number {
  const [now, setNow] = useState(() => Date.now())
  const onTimeoutRef = useRef(onTimeout)
  onTimeoutRef.current = onTimeout

  useEffect(() => {
    if (deadline == null) return
    const id = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [deadline])

  const remainingMs = deadline == null ? 0 : Math.max(0, deadline - now)
  const fired = useRef(false)

  useEffect(() => {
    fired.current = false
  }, [deadline])

  useEffect(() => {
    if (deadline == null || remainingMs > 0 || fired.current) return
    fired.current = true
    onTimeoutRef.current()
  }, [deadline, remainingMs])

  return remainingMs
}
