import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { STATUSES, STATUS_KEYS, STATUS_LABEL, TONE, ACTIVE, TZ, daysBetween } from '@/lib/applications'

export const metadata = { title: 'Applications' }

const chip = (on) =>
  `rounded-full border px-3 py-1 text-sm ${on ? 'border-[color:var(--accent)]' : 'border-[color:var(--line)] text-[color:var(--muted)]'}`

function when(today, d) {
  const n = daysBetween(today, d)
  return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? `${-n}d ago` : `in ${n} days`
}

export default async function ApplicationsPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Applications</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to track your job applications privately.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/applications' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ })
  const db = await getDb()
  const apps = await db.collection('applications').find({ userId: uid }).sort({ updatedAt: -1 }).toArray()

  const counts = {}
  for (const a of apps) counts[a.status] = (counts[a.status] || 0) + 1
  const filter = STATUS_KEYS.includes(sp.status) ? sp.status : ''
  const shown = filter ? apps.filter((a) => a.status === filter) : apps

  const upcoming = apps
    .filter((a) => a.nextDate && a.nextDate >= today && ![ 'rejected', 'withdrawn' ].includes(a.status))
    .sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1))
    .slice(0, 5)
  const overdue = apps.filter((a) => a.nextDate && a.nextDate < today && ACTIVE.includes(a.status))

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-3xl font-bold gradient-text">Applications</h1>
          <p className="text-sm text-[color:var(--muted)]">Only you can see these. Don&apos;t store passwords here.</p>
        </div>
        <Link href="/applications/new" className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          + New application
        </Link>
      </div>

      {(upcoming.length > 0 || overdue.length > 0) && (
        <section className="card mb-6 p-4">
          <h2 className="mb-2 font-semibold">Coming up</h2>
          <ul className="space-y-1 text-sm">
            {overdue.map((a) => (
              <li key={String(a._id)} className="text-amber-400">
                Overdue: <Link href={`/applications/${a._id}`} className="underline">{a.company}</Link>
                {a.nextLabel ? ` · ${a.nextLabel}` : ''} ({when(today, a.nextDate)})
              </li>
            ))}
            {upcoming.map((a) => (
              <li key={String(a._id)}>
                <Link href={`/applications/${a._id}`} className="underline">{a.company}</Link>
                {a.nextLabel ? ` · ${a.nextLabel}` : ''}{' '}
                <span className="text-[color:var(--muted)]">({a.nextDate}, {when(today, a.nextDate)})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/applications" className={chip(!filter)}>All ({apps.length})</Link>
        {STATUSES.map(([key, label]) => (
          <Link key={key} href={`/applications?status=${key}`} className={chip(filter === key)}>
            {label} ({counts[key] || 0})
          </Link>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card p-6 text-center text-sm text-[color:var(--muted)]">
          {apps.length === 0 ? 'No applications yet. Add the first one.' : 'Nothing with that status.'}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((a) => (
            <Link key={String(a._id)} href={`/applications/${a._id}`} className="card block p-4 hover:border-[color:var(--accent)]">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{a.company}</h3>
                <span className={`shrink-0 rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs ${TONE[a.status]}`}>
                  {STATUS_LABEL[a.status]}
                </span>
              </div>
              {a.role && <p className="text-sm text-[color:var(--muted)]">{a.role}</p>}
              {a.nextDate && (
                <p className="mt-2 text-xs text-[color:var(--muted)]">
                  Next: {a.nextLabel || 'date'} · {a.nextDate}
                </p>
              )}
              {(a.rounds || []).length > 0 && (
                <p className="mt-1 text-xs text-[color:var(--muted)]">{a.rounds.length} {a.rounds.length === 1 ? 'round' : 'rounds'} logged</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}