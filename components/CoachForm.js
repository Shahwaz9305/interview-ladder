'use client'
import { useState, useTransition } from 'react'
import ReactMarkdown from 'react-markdown'
import { requestFeedback } from '@/app/coach/actions'

const MAX = 1500

export default function CoachForm({ qid, left }) {
  const [text, setText] = useState('')
  const [state, setState] = useState(null)
  const [remaining, setRemaining] = useState(left)
  const [pending, startTransition] = useTransition()

  function onSubmit(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await requestFeedback(data)
      setState(res)
      if (typeof res.left === 'number') setRemaining(res.left)
    })
  }

  const r = state?.result
  const tone = !r ? '' : r.score >= 8 ? 'text-emerald-400' : r.score >= 5 ? 'text-amber-400' : 'text-rose-400'

  return (
    <div>
      <form onSubmit={onSubmit}>
        <input type="hidden" name="qid" value={qid} />
        <textarea
          name="answer"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX}
          rows={8}
          placeholder="Answer as you would in the interview..."
          className="card w-full p-3 text-sm"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[color:var(--muted)]">
          <span>{text.length} / {MAX} · {remaining} feedback{remaining === 1 ? '' : 's'} left today</span>
          <button
            type="submit"
            disabled={pending || remaining === 0}
            className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {pending ? 'Checking...' : 'Get feedback'}
          </button>
        </div>
        <p className="mt-2 text-xs text-[color:var(--muted)]">
          Your answer is sent to Google&apos;s Gemini. On the free tier Google may use it to improve its
          products, so don&apos;t include private or employer information.
        </p>
      </form>

      {state?.error && (
        <p role="alert" className="mt-4 rounded-lg border border-rose-400/40 p-3 text-sm text-rose-300">
          {state.error}
        </p>
      )}

      {r && (
        <div className="fade-up mt-6 space-y-4">
          <p className={`text-4xl font-bold ${tone}`}>
            {r.score}<span className="text-lg text-[color:var(--muted)]"> / 10</span>
          </p>

          {r.strengths.length > 0 && (
            <div>
              <h3 className="mb-1 font-semibold text-emerald-400">What you got right</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {r.strengths.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}

          {r.gaps.length > 0 && (
            <div>
              <h3 className="mb-1 font-semibold text-amber-400">What is missing</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {r.gaps.map((g) => <li key={g}>{g}</li>)}
              </ul>
            </div>
          )}

          {r.improved && (
            <div>
              <h3 className="mb-1 font-semibold">A stronger answer</h3>
              <p className="whitespace-pre-wrap text-sm">{r.improved}</p>
            </div>
          )}

          <details className="card p-3">
            <summary className="cursor-pointer text-sm font-medium">Reference answer</summary>
            {state.md ? (
              <div className="md mt-2 text-sm"><ReactMarkdown>{state.reference}</ReactMarkdown></div>
            ) : (
              <p className="mt-2 whitespace-pre-wrap text-sm">{state.reference}</p>
            )}
          </details>
        </div>
      )}
    </div>
  )
}