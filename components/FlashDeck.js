'use client'
import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'

const btn = 'rounded-lg border px-4 py-2 text-sm font-medium transition'

export default function FlashDeck({ cards }) {
  const initial = cards.map((_, i) => i)
  const [queue, setQueue] = useState(initial)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)

  const current = queue.length ? cards[queue[0]] : null

  function again() {
    if (!queue.length) return
    setQueue([...queue.slice(1), queue[0]])
    setFlipped(false)
  }
  function gotIt() {
    if (!queue.length) return
    setQueue(queue.slice(1))
    setKnown(known + 1)
    setFlipped(false)
  }
  function shuffle() {
    const arr = [...queue]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    setQueue(arr)
    setFlipped(false)
  }
  function restart() {
    setQueue(initial)
    setKnown(0)
    setFlipped(false)
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      if (e.key === ' ') { e.preventDefault(); setFlipped((f) => !f) }
      else if (e.key === 'ArrowLeft') again()
      else if (e.key === 'ArrowRight') gotIt()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!current) {
    return (
      <div className="card p-8 text-center">
        <h2 className="mb-2 text-xl font-semibold">Round complete</h2>
        <p className="mb-4 text-sm text-[color:var(--muted)]">You went through all {cards.length} cards.</p>
        <button onClick={restart} className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          Start again
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-[color:var(--muted)]">
        <span>{known} known · {queue.length} left</span>
        <button type="button" onClick={shuffle} className="underline">Shuffle</button>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show the front' : 'Show the answer'}
        className="card fade-up flex min-h-56 w-full flex-col items-center justify-center p-8 text-center"
      >
        <span className="mb-3 text-xs uppercase tracking-wide text-[color:var(--muted)]">
          {flipped ? 'Answer' : current.hint}
        </span>
        {flipped && current.md ? (
          <div className="md max-h-80 w-full overflow-y-auto text-left text-base"><ReactMarkdown>{current.back}</ReactMarkdown></div>
        ) : (
          <span className={`whitespace-pre-wrap ${flipped ? 'text-base' : 'text-xl font-semibold'}`}>
            {flipped ? current.back : current.front}
          </span>
        )}
        {!flipped && <span className="mt-4 text-xs text-[color:var(--muted)]">Click or press Space to flip</span>}
      </button>

      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <button onClick={again} className={`${btn} border-rose-400/50 text-rose-400`}>← Again</button>
        <button onClick={gotIt} className={`${btn} border-emerald-400/50 text-emerald-400`}>Got it →</button>
      </div>
    </div>
  )
}