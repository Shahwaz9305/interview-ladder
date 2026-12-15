import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { THEMES, THEME_LABEL, QUESTIONS } from '@/lib/behavioral'

export const metadata = { title: 'Behavioural stories' }

export default async function StoriesPage() {
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Behavioural stories</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to keep your own STAR stories. Only you can see them.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/stories' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const db = await getDb()
  const stories = await db.collection('stories').find({ userId: uid }).sort({ updatedAt: -1 }).toArray()

  const byTheme = {}
  for (const s of stories) for (const t of s.themes || []) (byTheme[t] ||= []).push(s)

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-3xl font-bold gradient-text">Behavioural stories</h1>
          <p className="text-sm text-[color:var(--muted)]">
            Prepare 6 to 8 real stories using Situation, Task, Action, Result. Don&apos;t include confidential employer details.
          </p>
        </div>
        <Link href="/stories/new" className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          + New story
        </Link>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Coverage</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEMES.map(([key, label]) => {
            const n = (byTheme[key] || []).length
            return (
              <div key={key} className={`card p-3 text-sm ${n ? '' : 'opacity-70'}`}>
                <div className="font-medium">{label}</div>
                <div className={n ? 'text-emerald-400' : 'text-amber-400'}>
                  {n ? `✓ ${n} ${n === 1 ? 'story' : 'stories'}` : 'No story yet'}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Your stories</h2>
        {stories.length === 0 ? (
          <div className="card p-6 text-center text-sm text-[color:var(--muted)]">
            No stories yet. Start with a time you fixed a bug under pressure or disagreed with a decision.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {stories.map((s) => (
              <Link key={String(s._id)} href={`/stories/${s._id}`} className="card block p-4 hover:border-[color:var(--accent)]">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-[color:var(--muted)]">{s.result}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(s.themes || []).map((t) => (
                    <span key={t} className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs">{THEME_LABEL[t]}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Questions you may be asked</h2>
        <div className="space-y-2">
          {QUESTIONS.map(({ q, theme }) => {
            const matches = byTheme[theme] || []
            return (
              <div key={q} className="card p-3 text-sm">
                <div>{q}</div>
                <div className="mt-1 text-xs text-[color:var(--muted)]">
                  {matches.length ? (
                    <>Use: {matches.slice(0, 3).map((s, i) => (
                      <span key={String(s._id)}>{i > 0 && ', '}<Link href={`/stories/${s._id}`} className="underline">{s.title}</Link></span>
                    ))}</>
                  ) : (
                    <span className="text-amber-400">No {THEME_LABEL[theme].toLowerCase()} story yet. <Link href="/stories/new" className="underline">Write one</Link></span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}