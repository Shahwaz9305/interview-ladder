'use client'
import Link from 'next/link'
import { useMemo, useSyncExternalStore } from 'react'
import { subscribeLastRead, readLastRead, parseLastRead, clearLastRead } from '@/lib/lastRead'

const SECTIONS = {
  theory: 'Theory', code: 'Code', output: 'Output', quiz: 'Quiz', revise: 'Quick revise', asked: 'Most asked',
}

export default function ContinueReading() {
  const raw = useSyncExternalStore(subscribeLastRead, readLastRead, () => null)
  const item = useMemo(() => parseLastRead(raw), [raw])
  if (!item) return null

  const [section, topic] = item.path.split('?')[0].split('/').filter(Boolean)
  const label = [SECTIONS[section] || section, topic].filter(Boolean).join(' · ')

  return (
    <div className="card fade-up mb-6 flex items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Continue where you left off</p>
        <p className="truncate font-medium">{item.title || 'Last question'}</p>
        <p className="text-xs text-[var(--muted)]">{label}</p>
      </div>
      <Link
        href={item.path + '#' + encodeURIComponent(item.id)}
        prefetch={false}
        className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white"
      >
        Resume →
      </Link>
      <button onClick={clearLastRead} aria-label="Clear" className="px-1 text-[var(--muted)]">✕</button>
    </div>
  )
}