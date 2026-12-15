'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { isSignedIn } from '@/lib/sync'
import { rateItem } from '@/hooks/useReview'

const pre = 'mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm'
const rateBtn = 'rounded-lg border px-4 py-2 text-sm font-medium transition'
const POINTS = { got: 1, unsure: 0.5, missed: 0 }
const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

function label(c) {
  return c.section === 'output' ? `Output: ${(c.frontCode || '').split('\n')[0]}` : c.title
}

export default function MockSession({ cards, minutes, topic, level, retryHref }) {
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [left, setLeft] = useState(minutes * 60)
  const [draft, setDraft] = useState('')
  const [results, setResults] = useState([])
  const [saveState, setSaveState] = useState('')
  const qStart = useRef(0)

  const done = i >= cards.length
  const timeUp = minutes > 0 && left <= 0
  const showAnswer = revealed || timeUp

  useEffect(() => {
    if (done || showAnswer || !minutes) return
    const t = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [done, showAnswer, minutes])

  useEffect(() => {
  qStart.current = Date.now()
}, [])

  async function finish(all) {
    if (!isSignedIn()) { setSaveState('not signed in, so this session was not saved'); return }
    try {
      const res = await fetch('/api/mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, level, results: all }),
      })
      setSaveState(res.ok ? 'session saved' : 'could not save this session')
    } catch {
      setSaveState('could not save this session')
    }
  }

  function rate(rating) {
    const c = cards[i]
    const secs = Math.min(3600, Math.round((Date.now() - qStart.current) / 1000))
    const next = [...results, { key: c.key, rating, secs }]
    setResults(next)
    if (isSignedIn()) rateItem(c.key, rating).catch(() => {})

    setRevealed(false)
    setDraft('')
    setLeft(minutes * 60)
    qStart.current = Date.now()
    setI(i + 1)
    if (i + 1 >= cards.length) finish(next)
  }

  if (done) {
    const score = Math.round((results.reduce((a, r) => a + POINTS[r.rating], 0) / results.length) * 100)
    const weak = results.map((r, k) => ({ ...r, card: cards[k] })).filter((r) => r.rating !== 'got')
    return (
      <div>
        <div className="card mb-4 p-6 text-center">
          <div className="text-5xl font-bold gradient-text">{score}%</div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Got it {results.filter((r) => r.rating === 'got').length} · Unsure {results.filter((r) => r.rating === 'unsure').length} · Missed {results.filter((r) => r.rating === 'missed').length}
          </p>
          {saveState && <p className="mt-1 text-xs text-[color:var(--muted)]">{saveState}</p>}
        </div>

        <div className="card mb-4 p-5">
          <h2 className="mb-3 font-semibold">Your answers</h2>
          <ul className="space-y-2 text-sm">
            {results.map((r, k) => (
              <li key={r.key} className="flex items-start justify-between gap-3">
                <span className="min-w-0">{k + 1}. {label(cards[k])}</span>
                <span className="shrink-0 text-[color:var(--muted)]">
                  {r.rating === 'got' ? '✓ Got it' : r.rating === 'unsure' ? '~ Unsure' : '✗ Missed'} · {mmss(r.secs)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {weak.length > 0 && (
          <div className="card mb-4 p-5">
            <h2 className="mb-2 font-semibold">Revisit these</h2>
            <p className="mb-2 text-xs text-[color:var(--muted)]">Added to your review queue.</p>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {weak.map((w) => (
                <li key={w.key}>
                  <Link href={`/${w.card.section}/${w.card.topic}`} className="hover:underline">{label(w.card)}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link href={retryHref} className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">New set, same settings</Link>
          <Link href="/mock" className="rounded-lg border border-[color:var(--line)] px-4 py-2 text-sm">Change settings</Link>
        </div>
      </div>
    )
  }

  const c = cards[i]
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-[color:var(--muted)]">
        <span>Question {i + 1} of {cards.length}</span>
        {minutes > 0 && (
          <span className={timeUp ? 'text-rose-400' : left <= 15 ? 'text-amber-400' : ''}>
            {timeUp ? "Time's up" : mmss(left)}
          </span>
        )}
      </div>

      <div className="card p-5">
        <h2 className="text-lg font-semibold">{c.title}</h2>
        {c.frontCode && <pre className={pre}><code>{c.frontCode}</code></pre>}
        {c.options.length > 0 && (
          <ul className="mt-3 list-disc pl-5 text-sm">
            {c.options.map((o, k) => <li key={k}>{o}</li>)}
          </ul>
        )}

        {!showAnswer && (
          <>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={5}
              placeholder="Type your answer, or say it out loud. Nothing here is saved."
              className="mt-4 w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm"
            />
            <button type="button" onClick={() => setRevealed(true)}
              className="mt-3 rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
              Reveal answer
            </button>
          </>
        )}

        {showAnswer && (
          <div className="mt-4 border-t border-[color:var(--line)] pt-4">
            {draft && (
              <p className="mb-3 whitespace-pre-wrap rounded-lg border border-[color:var(--line)] p-3 text-sm text-[color:var(--muted)]">
                <strong>Your answer:</strong> {draft}
              </p>
            )}
            {c.md
              ? <div className="md"><ReactMarkdown>{c.backText}</ReactMarkdown></div>
              : <p className="whitespace-pre-wrap text-sm">{c.backText}</p>}
            {c.extra && <p className="mt-2 text-sm text-[color:var(--muted)]">{c.extra}</p>}
            {c.backCode && <pre className={pre}><code>{c.backCode}</code></pre>}

            <p className="mb-2 mt-5 text-xs text-[color:var(--muted)]">How did you do?</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => rate('missed')} className={`${rateBtn} border-rose-400/50 text-rose-400`}>Missed</button>
              <button onClick={() => rate('unsure')} className={`${rateBtn} border-amber-400/50 text-amber-400`}>Unsure</button>
              <button onClick={() => rate('got')} className={`${rateBtn} border-emerald-400/50 text-emerald-400`}>Got it</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}