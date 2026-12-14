'use client'
import { useState } from 'react'
import { useProgress } from '@/hooks/useProgress'
import Badges from '@/components/Badges'
import SaveBar from '@/components/SaveBar'
import { send, isSignedIn } from '@/lib/sync'
import { rateItem } from '@/hooks/useReview'

export default function Quiz({ questions }) {
  const [picked, setPicked] = useState({}) // { [id]: optionIndex }
  const { mark } = useProgress()

  function choose(q, i) {
    if (picked[q.id] !== undefined) return
    setPicked((p) => ({ ...p, [q.id]: i }))
    send({ action: 'attempt', key: 'quiz:' + q.id, correct: i === q.correct })
    if (isSignedIn()) rateItem('quiz:' + q.id, i === q.correct ? 'got' : 'missed', { auto: true }).catch(() => {})
    if (i === q.correct) mark('quiz:' + q.id)
  }

  const answered = Object.keys(picked).length
  const score = questions.filter((q) => picked[q.id] === q.correct).length

  return (
    <div className="space-y-4">
      {questions.map((q) => {
        const sel = picked[q.id]
        const done = sel !== undefined
        return (
          <section key={q.id} className="card fade-up p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h3 className="min-w-0 font-semibold">{q.question}</h3>
              <Badges item={q} />
            </div>
            {q.code && (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm">
                  <code>{q.code}</code>
                </pre>
              )}

            <div className="mt-3 grid gap-2">
              {q.options.map((opt, i) => {
                let style = 'border-[color:var(--line)] hover:border-[color:var(--accent)]'
                if (done && i === q.correct) style = 'border-emerald-400 bg-emerald-400/10'
                else if (done && i === sel) style = 'border-rose-400 bg-rose-400/10'
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => choose(q, i)}
                    disabled={done}
                    className={`rounded-lg border px-3 py-2 text-left text-sm transition ${style}`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            {done && <p className="mt-3 text-sm text-[color:var(--muted)]">{q.why}</p>}
            <div className="mt-3"><SaveBar id={'quiz:' + q.id} /></div>
            {done && q.origin === 'github' && (
              <p className="mt-2 text-xs text-[color:var(--muted)]">
                Source: <a className="underline" href={q.sourceUrl} target="_blank" rel="noreferrer">{q.source}</a> ({q.license})
              </p>
            )}
          </section>
        )
      })}

      {answered > 0 && (
        <p className="text-sm text-[color:var(--muted)]">
          Score on this page: {score} / {answered} answered
        </p>
      )}
    </div>
  )
}