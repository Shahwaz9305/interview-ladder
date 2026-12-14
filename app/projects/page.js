import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { NOTICES } from '@/lib/notices'

export const metadata = { title: 'My projects' }

export default async function ProjectsPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">My projects</h1>
        <p className="mb-4 text-[color:var(--muted)]">
          Sign in to add your own projects and prepare interview questions for each. Only you can see them.
        </p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/projects' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const db = await getDb()
  const projects = await db.collection('projects').find({ userId: uid }).sort({ createdAt: -1 }).toArray()
  const counts = await db.collection('projectQuestions')
    .aggregate([{ $match: { userId: uid } }, { $group: { _id: '$projectId', n: { $sum: 1 } } }])
    .toArray()
  const countOf = Object.fromEntries(counts.map((c) => [c._id, c.n]))

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-3xl font-bold gradient-text">My projects</h1>
          <p className="text-sm text-[color:var(--muted)]">
            Only you can see these. Don&apos;t add confidential employer details.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          + New project
        </Link>
      </div>

      {NOTICES[sp.notice] && <p className="card mb-4 p-3 text-sm">{NOTICES[sp.notice]}</p>}

      {projects.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="mb-4 text-[color:var(--muted)]">No projects yet.</p>
          <Link
            href="/projects/new"
            className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white"
          >
            Add your first project
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={String(p._id)}
              href={`/projects/${p._id}`}
              className="card fade-up block p-4 hover:border-[color:var(--accent)]"
            >
              <h2 className="font-semibold">{p.name}</h2>
              {p.role && <p className="text-xs text-[color:var(--muted)]">{p.role}</p>}
              {p.description && (
                <p className="mt-2 line-clamp-2 text-sm text-[color:var(--muted)]">{p.description}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {p.techStack.map((t) => (
                  <span key={t} className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs">{t}</span>
                ))}
                <span className="ml-auto text-xs text-[color:var(--muted)]">
                  {countOf[String(p._id)] || 0} questions
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}