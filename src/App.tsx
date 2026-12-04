import { useCallback, useEffect, useMemo, useState } from "react"
import { currentPlayer, reduce, startGame, type Action } from "./game"
import { builtInQuizzes } from "./quizzes"
import { load, save } from "./storage"
import { GameView } from "./screens/Game"
import { Editor } from "./screens/Editor"
import { Lobby } from "./screens/Lobby"
import type { Persisted } from "./types"

export function App() {
  const [data, setData] = useState<Persisted>(() => load())
  const [editor, setEditor] = useState(false)

  useEffect(() => {
    save(data)
  }, [data])

  const dispatch = useCallback((action: Action) => {
    setData((current) => (current.game ? { ...current, game: reduce(current.game, action) } : current))
  }, [])

  useEffect(() => {
    const game = data.game
    if (!game && editor) {
      document.documentElement.lang = "mn"
      document.title = "Асуулт бэлдэх · Асуултын үдэш"
      return
    }
    if (!game) {
      document.documentElement.lang = "en"
      document.title = "Quiz Night"
      return
    }
    document.documentElement.lang = "mn"
    if (game.phase === "results") {
      document.title = "Дүн · Асуултын үдэш"
      return
    }
    document.title = `${currentPlayer(game).name}-н ээлж · Асуултын үдэш`
  }, [data.game, editor])

  const quizzes = useMemo(() => [...builtInQuizzes, ...data.customQuizzes], [data.customQuizzes])

  if (data.game) {
    return (
      <GameView
        game={data.game}
        dispatch={dispatch}
        onQuit={() => setData((current) => ({ ...current, game: null }))}
      />
    )
  }

  if (editor) {
    return (
      <Editor
        quizzes={data.customQuizzes}
        onChange={(customQuizzes) =>
          setData((current) => {
            const known = new Set([...builtInQuizzes.map((quiz) => quiz.id), ...customQuizzes.map((quiz) => quiz.id)])
            return {
              ...current,
              customQuizzes,
              selectedQuizId: known.has(current.selectedQuizId) ? current.selectedQuizId : builtInQuizzes[0].id,
            }
          })
        }
        onUse={(id) => {
          setData((current) => ({ ...current, selectedQuizId: id }))
          setEditor(false)
        }}
        onBack={() => setEditor(false)}
      />
    )
  }

  return (
    <Lobby
      roster={data.roster}
      quizzes={quizzes}
      selectedQuizId={data.selectedQuizId}
      onRoster={(roster) => setData((current) => ({ ...current, roster }))}
      onSelectQuiz={(selectedQuizId) => setData((current) => ({ ...current, selectedQuizId }))}
      onStart={(quiz) =>
        setData((current) => ({
          ...current,
          selectedQuizId: quiz.id,
          game: startGame(quiz, current.roster),
        }))
      }
      onEdit={() => setEditor(true)}
    />
  )
}
