'use client'
import { useState } from 'react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { rateItem } from '@/hooks/useReview'

const pre = 'mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm'
const rateBtn = 'rounded-lg border px-4 py-2 text-sm font-medium transition disabled:opacity-50'

export default function ReviewSession({ cards, moreDue }) {
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tally, setTally] = useState({ missed: 0, unsure: 0, got: 0 })

  if (i >= cards.length) {
    return (
      <div className="card p-6 text-center">
        <h2 className="mb-2 text-xl font-semibold">Session done</h2>
        <p className="mb-4 text-sm text-[color:var(--muted)]">
          Missed {tally.missed} · Unsure {tally.unsure} · Got it {tally.got}
        </p>
        {moreDue > 0 && <p className="mb-4 text-sm">{moreDue} more questions are still due. Reload this page for the next set.</p>}
        <Link href="/dashboard" className="underline">Back to dashboard</Link>
      </div>
    )
  }

  const c = cards[i]

  async function rate(rating) {
    setBusy(true)
    try { await rateItem(c.key, rating) } catch {}
    setTally((t) => ({ ...t, [rating]: t[rating] + 1 }))
    setShown(false)
    setBusy(false)
    setI(i + 1)
  }

  return (
    <div>
      <p className="mb-3 text-sm text-[color:var(--muted)]">
        {i + 1} / {cards.length} · {c.section} · {c.topic}
      </p>
      <div className="card p-5">
        <h2 className="text-lg font-semibold">{c.title}</h2>
        {c.frontCode && <pre className={pre}><code>{c.frontCode}</code></pre>}
        {c.options.length > 0 && (
          <ul className="mt-3 list-disc pl-5 text-sm">{c.options.map((o, k) => <li key={k}>{o}</li>)}</ul>
        )}

        {!shown ? (
          <button type="button" onClick={() => setShown(true)}
            className="mt-5 rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
            Show answer
          </button>
        ) : (
          <div className="mt-5 border-t border-[color:var(--line)] pt-4">
            {c.md
              ? <div className="md"><ReactMarkdown>{c.backText}</ReactMarkdown></div>
              : <p className="whitespace-pre-wrap text-sm">{c.backText}</p>}
            {c.extra && <p className="mt-2 text-sm text-[color:var(--muted)]">{c.extra}</p>}
            {c.backCode && <pre className={pre}><code>{c.backCode}</code></pre>}

            <p className="mb-2 mt-5 text-xs text-[color:var(--muted)]">How well did you know it?</p>
            <div className="flex flex-wrap gap-2">
              <button disabled={busy} onClick={() => rate('missed')} className={`${rateBtn} border-rose-400/50 text-rose-400`}>Missed</button>
              <button disabled={busy} onClick={() => rate('unsure')} className={`${rateBtn} border-amber-400/50 text-amber-400`}>Unsure</button>
              <button disabled={busy} onClick={() => rate('got')} className={`${rateBtn} border-emerald-400/50 text-emerald-400`}>Got it</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}