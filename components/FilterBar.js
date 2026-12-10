import Link from 'next/link'
import { buildHref } from '@/lib/url'
import { origins } from '@/lib/origins'
import { levels } from '@/data/topics'

function Chip({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active
          ? 'border-[color:var(--accent)] bg-[color:var(--accent)]/15'
          : 'border-[color:var(--line)] text-[color:var(--muted)] hover:text-[color:var(--foreground)]'
      }`}
    >
      {children}
    </Link>
  )
}

export default function FilterBar({ basePath, level = '', origin = '' }) {
  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-14 text-xs uppercase tracking-wide text-[color:var(--muted)]">Level</span>
        <Chip href={buildHref(basePath, { origin })} active={!level}>All</Chip>
        {levels.map((l) => (
          <Chip key={l} href={buildHref(basePath, { level: l, origin })} active={level === l}>{l}</Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-14 text-xs uppercase tracking-wide text-[color:var(--muted)]">Source</span>
        <Chip href={buildHref(basePath, { level })} active={!origin}>All</Chip>
        {origins.map(([key, label]) => (
          <Chip key={key} href={buildHref(basePath, { level, origin: key })} active={origin === key}>{label}</Chip>
        ))}
      </div>
    </div>
  )
}