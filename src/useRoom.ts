import { useEffect, useState } from "react"
import type { LiveRoom } from "./live"
import { getSocket } from "./socket"

export function useRoom() {
  const [room, setRoom] = useState<LiveRoom | null>(null)
  const [ended, setEnded] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const socket = getSocket()
    function onRoom(next: LiveRoom) {
      setEnded(false)
      setRoom(next)
    }
    function onEnded() {
      setEnded(true)
      setRoom(null)
    }
    function onError(message: string) {
      setError(message)
    }
    socket.on("room", onRoom)
    socket.on("room-ended", onEnded)
    socket.on("error-message", onError)
    return () => {
      socket.off("room", onRoom)
      socket.off("room-ended", onEnded)
      socket.off("error-message", onError)
    }
  }, [])

  return { room, ended, error, setError, setRoom, setEnded }
}
