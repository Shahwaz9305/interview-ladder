'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { isSignedIn } from '@/lib/sync'
import { useReview, rateItem } from '@/hooks/useReview'

const btn = 'rounded-full border border-[color:var(--line)] px-3 py-1 text-xs transition hover:border-[color:var(--accent)] disabled:opacity-50'

function fmt(day) {
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function ReviewBar({ id }) {
  const reviews = useReview()
  const r = reviews[id]
  const [busy, setBusy] = useState(false)

  async function rate(rating) {
    if (!isSignedIn()) { signIn('github'); return }
    setBusy(true)
    try { await rateItem(id, rating) } catch {}
    setBusy(false)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-[color:var(--muted)]">How well did you know this?</span>
      <button type="button" disabled={busy} onClick={() => rate('missed')} className={`${btn} text-rose-400`}>Missed</button>
      <button type="button" disabled={busy} onClick={() => rate('unsure')} className={`${btn} text-amber-400`}>Unsure</button>
      <button type="button" disabled={busy} onClick={() => rate('got')} className={`${btn} text-emerald-400`}>Got it</button>
      <span className="text-xs text-[color:var(--muted)]">
        {r ? `Next review ${fmt(r.dueDay)} · box ${r.box}/5` : 'Not in your review queue yet'}
      </span>
    </div>
  )
}