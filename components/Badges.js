import { originLabel } from '@/lib/origins'

const levelStyle = {
  Beginner: 'text-emerald-400 border-emerald-400/30',
  Mid: 'text-amber-400 border-amber-400/30',
  Senior: 'text-rose-400 border-rose-400/30',
}

export default function Badges({ item }) {
  const origin = item.origin || 'manual'
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
      {item.level && (
        <span className={`rounded-full border px-2 py-0.5 text-xs ${levelStyle[item.level] || ''}`}>
          {item.level}
        </span>
      )}
      <span className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs text-[color:var(--muted)]">
        {originLabel[origin]}
      </span>
    </div>
  )
}