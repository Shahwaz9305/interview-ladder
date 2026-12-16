'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import OriginBadge from '@/components/OriginBadge'

const KEY = 'interview-ladder-daily'
const TZ = 'Asia/Kolkata'
const SWIPE = 90 // pixels you must drag before it counts as a swipe

const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())

export default function DailyCards() {
  const pathname = usePathname()
  const [cards, setCards] = useState(null)
  const [index, setIndex] = useState(0)
  const [known, setKnown] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [fly, setFly] = useState(null) // 'left' | 'right' | null
  const startX = useRef(null)
  const moved = useRef(false)
  const timer = useRef(null)
  const open = cards !== null

  // first visit of the day: fetch the cards and remember today's date
  useEffect(() => {
    if (pathname.startsWith('/mock/run')) return
    try {
      if (localStorage.getItem(KEY) === dayKey()) return
    } catch {
      return // storage blocked: don't show on every page
    }
    let ignore = false
    fetch('/api/daily')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (ignore || !data?.cards?.length) return
        try { localStorage.setItem(KEY, dayKey()) } catch { /* storage blocked */ }
        setCards(data.cards)
      })
      .catch(() => {})
    return () => { ignore = true }
  }, [pathname])

  useEffect(() => () => clearTimeout(timer.current), [])

  // stop the page behind from scrolling while the modal is open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  function close() {
    clearTimeout(timer.current)
    setCards(null)
    setIndex(0); setKnown(0); setFlipped(false); setDx(0); setFly(null); setDragging(false)
  }

  function swipe(dir) {
    if (!cards || index >= cards.length || fly) return
    setFly(dir)
    if (dir === 'right') setKnown((k) => k + 1)
    timer.current = setTimeout(() => {
      setIndex((i) => i + 1)
      setFly(null); setDx(0); setFlipped(false)
    }, 260)
  }

  function onDown(e) {
    if (fly) return
    startX.current = e.clientX
    moved.current = false
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function onMove(e) {
    if (startX.current === null) return
    const d = e.clientX - startX.current
    if (Math.abs(d) > 6) moved.current = true
    setDx(d)
  }
  function onUp() {
    if (startX.current === null) return
    startX.current = null
    setDragging(false)
    if (dx > SWIPE) swipe('right')
    else if (dx < -SWIPE) swipe('left')
    else {
      setDx(0)
      if (!moved.current) setFlipped((f) => !f) // a tap, not a drag
    }
  }
  function onCancel() {
    startX.current = null
    setDragging(false)
    setDx(0)
  }

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowLeft') swipe('left')
      else if (e.key === 'ArrowRight') swipe('right')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!cards) return null

  const done = index >= cards.length
  const card = cards[index]
  const next = cards[index + 1]
  const x = fly === 'right' ? 520 : fly === 'left' ? -520 : dx
  const power = Math.min(Math.abs(x) / SWIPE, 1)
  const btn = 'rounded-full border bg-black/30 px-5 py-2 text-sm font-medium backdrop-blur transition hover:bg-black/50'

  return (
    <div
      className="daily-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Today's interview cards"
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
    >
      <div className="daily-pop w-full max-w-md select-none">
        <div className="mb-4 flex items-center justify-between text-white/80">
          <div>
            <p className="text-xs uppercase tracking-widest">Today&apos;s cards</p>
            <div className="mt-2 flex gap-1.5">
              {cards.map((c, i) => (
                <span
                  key={c.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index && !done ? 'w-6 bg-white' : i < index ? 'w-3 bg-white/70' : 'w-3 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="rounded-full border border-white/20 px-3 py-1 text-sm hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {done ? (
          <div className="daily-border rounded-2xl p-[1.5px]">
            <div className="rounded-2xl bg-[color:var(--background)] p-8 text-center">
              <div className="daily-float mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-2xl font-bold text-white">
                ✓
              </div>
              <h2 className="mb-1 text-xl font-semibold">All done for today</h2>
              <p className="mb-5 text-sm text-[color:var(--muted)]">
                {known} known · {cards.length - known} to review. New cards tomorrow.
              </p>
              <div className="flex justify-center gap-3">
                <Link
                  href="/dashboard"
                  onClick={close}
                  className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white"
                >
                  Go to dashboard
                </Link>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-lg border border-[color:var(--line)] px-4 py-2 text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="relative">
              {next && (
                <div
                  aria-hidden
                  className="absolute inset-0 translate-y-3 scale-95 rounded-2xl border border-white/10 bg-[color:var(--background)] opacity-60"
                />
              )}

              <div
                role="button"
                tabIndex={0}
                aria-label={flipped ? 'Show the question' : 'Show the answer'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped((f) => !f) }
                }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onCancel}
                style={{
                  transform: `translateX(${x}px) rotate(${x / 20}deg)`,
                  opacity: fly ? 0 : 1,
                  transition: dragging ? 'none' : 'transform .26s ease, opacity .26s ease',
                  touchAction: 'pan-y',
                }}
                className="daily-border relative cursor-grab rounded-2xl p-[1.5px] active:cursor-grabbing"
              >
                <div className="relative flex min-h-[22rem] flex-col overflow-hidden rounded-2xl bg-[color:var(--background)] p-6">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />

                  <div className="relative flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-[color:var(--muted)]">
                      {card.topicName}
                    </span>
                    <OriginBadge origin={card.origin} />
                    <span className="ml-auto text-[color:var(--muted)]">{index + 1} / {cards.length}</span>
                  </div>

                  <span
                    style={{ opacity: x > 0 ? power : 0 }}
                    className="pointer-events-none absolute left-5 top-14 -rotate-12 rounded-md border-2 border-emerald-400 px-2 py-0.5 text-sm font-bold tracking-widest text-emerald-400"
                  >
                    KNOW IT
                  </span>
                  <span
                    style={{ opacity: x < 0 ? power : 0 }}
                    className="pointer-events-none absolute right-5 top-14 rotate-12 rounded-md border-2 border-rose-400 px-2 py-0.5 text-sm font-bold tracking-widest text-rose-400"
                  >
                    REVIEW
                  </span>

                  <div key={flipped ? 'back' : 'front'} className="fade-up relative my-auto py-6 text-center">
                    <p className="mb-3 text-xs uppercase tracking-widest text-[color:var(--muted)]">
                      {flipped ? 'Answer' : 'Question'}
                    </p>
                    {!flipped ? (
                      <h2 className="text-xl font-semibold leading-snug">{card.question}</h2>
                    ) : card.md ? (
                      <div className="md max-h-56 overflow-y-auto text-left text-sm">
                        <ReactMarkdown>{card.answer}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="max-h-56 overflow-y-auto whitespace-pre-wrap text-left text-sm">{card.answer}</p>
                    )}
                  </div>

                  <p className="relative text-center text-xs text-[color:var(--muted)]">
                    {flipped ? (
                      <Link href={`/revise/${card.topic}`} onClick={close} onPointerDown={(e) => e.stopPropagation()} className="underline">
                        More on this topic →
                      </Link>
                    ) : (
                      'Tap to reveal · swipe right if you know it'
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={() => swipe('left')} className={`${btn} border-rose-400/60 text-rose-300`}>
                ← Review later
              </button>
              <button type="button" onClick={() => swipe('right')} className={`${btn} border-emerald-400/60 text-emerald-300`}>
                Know it →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}