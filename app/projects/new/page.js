import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { createProject, createFromGithub } from '../actions'
import { NOTICES } from '@/lib/notices'

export const metadata = { title: 'New project' }

const field =
  'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

export default async function NewProjectPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()

  if (!session?.user?.id) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">New project</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to add a project.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/projects/new' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/projects" className="text-sm text-[color:var(--muted)] hover:underline">← All projects</Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold gradient-text">New project</h1>

      {NOTICES[sp.notice] && <p className="card mb-4 p-3 text-sm">{NOTICES[sp.notice]}</p>}

      <form action={createFromGithub} className="card mb-4 space-y-3 p-5">
        <h2 className="font-semibold">Import from GitHub</h2>
        <input name="url" required maxLength={200} placeholder="https://github.com/owner/repo" className={field} />
        <p className="text-xs text-[color:var(--muted)]">
          Public repositories only. Name, description, languages and README are read to create the card.
        </p>
        <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          Import project
        </button>
      </form>

      <div className="mb-4 flex items-center gap-3 text-xs uppercase tracking-wide text-[color:var(--muted)]">
        <span className="h-px flex-1 bg-[color:var(--line)]" />
        or add manually
        <span className="h-px flex-1 bg-[color:var(--line)]" />
      </div>

      <form action={createProject} className="card space-y-3 p-5">
        <h2 className="font-semibold">Add a project manually</h2>
        <input name="name" required maxLength={80} placeholder="Project name (e.g. Draftly)" className={field} />
        <input name="role" maxLength={80} placeholder="Your role (e.g. Full-stack developer)" className={field} />
        <input name="techStack" maxLength={400} placeholder="Tech stack, comma separated (React, Node, MongoDB)" className={field} />
        <textarea name="description" maxLength={1000} rows={3} placeholder="What does it do? Key features, challenges you solved" className={field} />
        <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          Add project
        </button>
      </form>
    </main>
  )
}