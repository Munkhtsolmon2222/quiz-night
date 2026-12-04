import { useEffect, useRef, useState } from "react"
import type { Question, Quiz } from "../types"
import { blankQuiz, builtInQuizzes, duplicateQuiz, exportQuiz, importQuiz } from "../quizzes"
import { questionKind } from "../format"

type Draft = {
  editingId: string | null
  mode: "mcq" | "text"
  prompt: string
  choices: string[]
  answer: number
  accept: string
  seconds: number
}

function emptyDraft(): Draft {
  return {
    editingId: null,
    mode: "mcq",
    prompt: "",
    choices: ["", "", "", ""],
    answer: 0,
    accept: "",
    seconds: 20,
  }
}

function clampSeconds(value: number): number {
  if (!Number.isFinite(value)) return 20
  return Math.max(5, Math.min(180, Math.round(value)))
}

function download(quiz: Quiz) {
  const blob = new Blob([exportQuiz(quiz)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  const slug = quiz.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)
  link.download = `${slug || "quiz"}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function Editor({
  quizzes,
  onChange,
  onUse,
  onBack,
}: {
  quizzes: Quiz[]
  onChange: (quizzes: Quiz[]) => void
  onUse: (id: string) => void
  onBack: () => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(quizzes[0]?.id ?? null)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [error, setError] = useState("")
  const [importError, setImportError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [paste, setPaste] = useState("")
  const formRef = useRef<HTMLFormElement>(null)
  const quiz = quizzes.find((entry) => entry.id === selectedId) ?? null

  useEffect(() => {
    setDraft(emptyDraft())
    setError("")
    setConfirmDelete(false)
  }, [selectedId])

  function patch(id: string, updater: (quiz: Quiz) => Quiz) {
    onChange(quizzes.map((entry) => (entry.id === id ? updater(entry) : entry)))
  }

  function addQuiz(next: Quiz) {
    onChange([...quizzes, next])
    setSelectedId(next.id)
  }

  function saveQuestion() {
    if (!quiz) return
    const prompt = draft.prompt.trim()
    if (!prompt) {
      setError("Асуултаа бич.")
      return
    }
    if (prompt.length > 200) {
      setError("Асуулт 200 тэмдэгтээс богино байх ёстой.")
      return
    }
    const seconds = clampSeconds(draft.seconds)
    let question: Question
    if (draft.mode === "mcq") {
      const choices = draft.choices.map((choice) => choice.trim())
      if (choices.some((choice) => !choice)) {
        setError("Хоосон сонголтыг бөглө, эсвэл хас.")
        return
      }
      if (choices.length < 2) {
        setError("Дор хаяж хоёр сонголт нэм.")
        return
      }
      if (choices.some((choice) => choice.length > 80)) {
        setError("Сонголт бүр 80 тэмдэгтээс богино байх ёстой.")
        return
      }
      question = {
        id: draft.editingId ?? crypto.randomUUID(),
        type: "mcq",
        prompt,
        choices,
        answer: draft.answer,
        seconds,
      }
    } else {
      const accept = draft.accept
        .split("\n")
        .map((entry) => entry.trim())
        .filter(Boolean)
      if (accept.length === 0) {
        setError("Дор хаяж нэг зөв хариулт нэм. Мөр бүрд нэг.")
        return
      }
      if (accept.some((entry) => entry.length > 80)) {
        setError("Зөв хариулт бүр 80 тэмдэгтээс богино байх ёстой.")
        return
      }
      question = {
        id: draft.editingId ?? crypto.randomUUID(),
        type: "text",
        prompt,
        accept,
        seconds,
      }
    }
    if (!draft.editingId && quiz.questions.length >= 200) {
      setError("Асуулт хамгийн ихдээ 200 байж болно.")
      return
    }
    patch(quiz.id, (current) => ({
      ...current,
      questions: draft.editingId
        ? current.questions.map((entry) => (entry.id === question.id ? question : entry))
        : [...current.questions, question],
    }))
    setDraft(emptyDraft())
    setError("")
  }

  function editQuestion(question: Question) {
    setDraft({
      editingId: question.id,
      mode: question.type,
      prompt: question.prompt,
      choices: question.type === "mcq" ? [...question.choices] : ["", "", "", ""],
      answer: question.type === "mcq" ? question.answer : 0,
      accept: question.type === "text" ? question.accept.join("\n") : "",
      seconds: question.seconds,
    })
    setError("")
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }))
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    if (!quiz) return
    const target = index + direction
    if (target < 0 || target >= quiz.questions.length) return
    const questions = [...quiz.questions]
    const [item] = questions.splice(index, 1)
    questions.splice(target, 0, item)
    patch(quiz.id, (current) => ({ ...current, questions }))
  }

  function bringIn(text: string) {
    const result = importQuiz(text)
    if ("error" in result) {
      setImportError(result.error)
      return
    }
    setImportError("")
    setPaste("")
    addQuiz(result.quiz)
  }

  return (
    <div className="editor">
      <aside className="editor-side panel">
        <button type="button" className="text-link back" onClick={onBack}>
          Лобби руу буцах
        </button>
        <h1>Асуулт бэлдэх</h1>
        <p className="hint">Асуултаа үдэшээс өмнө бич. Эхэлмэгц дэлгэц ээлж бүрийг явуулна.</p>
        <div className="stack">
          <button type="button" className="ghost" onClick={() => addQuiz(blankQuiz())}>
            Шинэ хоосон асуулт
          </button>
          <button type="button" className="ghost" onClick={() => addQuiz(duplicateQuiz(builtInQuizzes[0]))}>
            Баасан гарагийн асуултаас эхлэх
          </button>
          <label className="ghost file-label">
            JSON оруулах
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                event.target.value = ""
                if (!file) return
                bringIn(await file.text())
              }}
            />
          </label>
        </div>
        {importError && (
          <p className="form-error" role="alert">
            {importError}
          </p>
        )}
        <details className="paste">
          <summary>JSON буулгах</summary>
          <textarea
            value={paste}
            onChange={(event) => setPaste(event.target.value)}
            rows={6}
            placeholder={'{\n  "title": "Багийн асуулт",\n  "questions": []\n}'}
            spellCheck={false}
          />
          <button type="button" className="ghost" onClick={() => bringIn(paste)} disabled={!paste.trim()}>
            Буулгасан асуултыг оруулах
          </button>
        </details>
        {quizzes.length === 0 ? (
          <p className="empty">Таны асуултууд энд гарна.</p>
        ) : (
          <div className="quiz-list" role="listbox" aria-label="Таны асуултууд">
            {quizzes.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="quiz-card"
                role="option"
                aria-selected={entry.id === quiz?.id}
                onClick={() => setSelectedId(entry.id)}
              >
                <span className="quiz-card-top">
                  <strong>{entry.title}</strong>
                </span>
                <span className="quiz-card-meta">{`${entry.questions.length} асуулт`}</span>
              </button>
            ))}
          </div>
        )}
      </aside>
      <section className="editor-main panel">
        {!quiz ? (
          <p className="empty">Асуулт үүсгэ, эсвэл Баасан гарагийн асуултаас эхэл.</p>
        ) : (
          <>
            <label className="field" htmlFor="quiz-title">
              Гарчиг
              <input
                id="quiz-title"
                value={quiz.title}
                maxLength={60}
                onChange={(event) => patch(quiz.id, (current) => ({ ...current, title: event.target.value }))}
                onBlur={(event) => {
                  const title = event.target.value.trim() || "Нэргүй асуулт"
                  patch(quiz.id, (current) => ({ ...current, title }))
                }}
              />
            </label>
            <label className="field" htmlFor="quiz-blurb">
              Тэмдэглэл
              <input
                id="quiz-blurb"
                value={quiz.blurb}
                maxLength={160}
                placeholder="Лоббид гарах товч мөр"
                onChange={(event) => patch(quiz.id, (current) => ({ ...current, blurb: event.target.value }))}
              />
            </label>
            <div className="editor-actions">
              <button type="button" className="primary" onClick={() => onUse(quiz.id)} disabled={quiz.questions.length === 0}>
                Энэ асуултыг ашиглах
              </button>
              <button type="button" className="ghost" onClick={() => download(quiz)} disabled={quiz.questions.length === 0}>
                JSON татах
              </button>
              {confirmDelete ? (
                <span className="confirm-inline">
                  {quiz.title}-г устгах уу?
                  <button type="button" className="ghost" onClick={() => setConfirmDelete(false)}>
                    Үлдээх
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      const next = quizzes.filter((entry) => entry.id !== quiz.id)
                      onChange(next)
                      setSelectedId(next[0]?.id ?? null)
                    }}
                  >
                    Устгах
                  </button>
                </span>
              ) : (
                <button type="button" className="ghost" onClick={() => setConfirmDelete(true)}>
                  Асуултыг устгах
                </button>
              )}
            </div>
            {quiz.questions.length === 0 ? (
              <p className="empty">Асуулт алга. Доор сонголттой эсвэл бичгийн хариулт нэм.</p>
            ) : (
              <ol className="question-list">
                {quiz.questions.map((question, index) => (
                  <li key={question.id} className={draft.editingId === question.id ? "question-row is-editing" : "question-row"}>
                    <div>
                      <p className="question-kicker">{`${index + 1}. ${questionKind(question)} · ${question.seconds} сек`}</p>
                      <p>{question.prompt}</p>
                    </div>
                    <span className="row-actions">
                      <button type="button" onClick={() => editQuestion(question)}>
                        Засах
                      </button>
                      <button type="button" onClick={() => moveQuestion(index, -1)} disabled={index === 0} aria-label={`${index + 1}-р асуултыг дээшлүүлэх`}>
                        Дээш
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQuestion(index, 1)}
                        disabled={index === quiz.questions.length - 1}
                        aria-label={`${index + 1}-р асуултыг доошлуулах`}
                      >
                        Доош
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          patch(quiz.id, (current) => ({
                            ...current,
                            questions: current.questions.filter((entry) => entry.id !== question.id),
                          }))
                          if (draft.editingId === question.id) setDraft(emptyDraft())
                        }}
                        aria-label={`${index + 1}-р асуултыг устгах`}
                      >
                        Устгах
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <form
              ref={formRef}
              className="composer"
              onSubmit={(event) => {
                event.preventDefault()
                saveQuestion()
              }}
            >
              <h2>{draft.editingId ? "Асуулт засах" : "Асуулт нэмэх"}</h2>
              <div className="segmented" role="group" aria-label="Асуултын төрөл">
                <button
                  type="button"
                  aria-pressed={draft.mode === "mcq"}
                  onClick={() => setDraft((current) => ({ ...current, mode: "mcq" }))}
                >
                  Сонголттой
                </button>
                <button
                  type="button"
                  aria-pressed={draft.mode === "text"}
                  onClick={() => setDraft((current) => ({ ...current, mode: "text" }))}
                >
                  Бичгээр
                </button>
              </div>
              <label className="field" htmlFor="prompt">
                Асуулт
                <textarea
                  id="prompt"
                  value={draft.prompt}
                  onChange={(event) => setDraft((current) => ({ ...current, prompt: event.target.value }))}
                  rows={3}
                  maxLength={200}
                />
              </label>
              {draft.mode === "mcq" ? (
                <fieldset className="choices-edit">
                  <legend>Сонголтууд</legend>
                  {draft.choices.map((choice, index) => (
                    <div key={index} className="choice-edit">
                      <label>
                        <input
                          type="radio"
                          name="correct"
                          checked={draft.answer === index}
                          onChange={() => setDraft((current) => ({ ...current, answer: index }))}
                        />
                        <span className="sr-only">{index + 1}-р сонголт зөв</span>
                      </label>
                      <input
                        value={choice}
                        maxLength={80}
                        aria-label={`${index + 1}-р сонголт`}
                        placeholder={`${index + 1}-р сонголт`}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            choices: current.choices.map((entry, choiceIndex) =>
                              choiceIndex === index ? event.target.value : entry,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        disabled={draft.choices.length <= 2}
                        aria-label={`${index + 1}-р сонголтыг хасах`}
                        onClick={() =>
                          setDraft((current) => {
                            if (current.choices.length <= 2) return current
                            const choices = current.choices.filter((_, choiceIndex) => choiceIndex !== index)
                            let answer = current.answer
                            if (index === answer) answer = 0
                            else if (index < answer) answer -= 1
                            return { ...current, choices, answer }
                          })
                        }
                      >
                        Хасах
                      </button>
                    </div>
                  ))}
                  {draft.choices.length < 6 && (
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => setDraft((current) => ({ ...current, choices: [...current.choices, ""] }))}
                    >
                      Сонголт нэмэх
                    </button>
                  )}
                  <p className="hint">Зөв хариултын хажууд байгаа дугуйг сонго.</p>
                </fieldset>
              ) : (
                <label className="field" htmlFor="accept">
                  Зөв хариултууд, мөр бүрд нэг
                  <textarea
                    id="accept"
                    value={draft.accept}
                    onChange={(event) => setDraft((current) => ({ ...current, accept: event.target.value }))}
                    rows={4}
                    spellCheck={false}
                    placeholder={"Канберра"}
                  />
                </label>
              )}
              <div className="seconds-row">
                <span id="seconds-label">Секунд</span>
                <div className="segmented" role="group" aria-labelledby="seconds-label">
                  {[15, 20, 30].map((seconds) => (
                    <button
                      key={seconds}
                      type="button"
                      aria-pressed={draft.seconds === seconds}
                      onClick={() => setDraft((current) => ({ ...current, seconds }))}
                    >
                      {seconds} сек
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={5}
                  max={180}
                  aria-label="Цагны секунд"
                  value={draft.seconds}
                  onChange={(event) => {
                    const next = Number(event.target.value)
                    if (Number.isFinite(next)) setDraft((current) => ({ ...current, seconds: next }))
                  }}
                />
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="actions">
                {draft.editingId && (
                  <button type="button" className="ghost" onClick={() => setDraft(emptyDraft())}>
                    Засварыг болих
                  </button>
                )}
                <button type="submit" className="primary">
                  {draft.editingId ? "Асуултыг хадгалах" : "Асуулт нэмэх"}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
