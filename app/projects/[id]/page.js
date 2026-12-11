import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ObjectId } from 'mongodb'
import ReactMarkdown from 'react-markdown'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import FilterBar from '@/components/FilterBar'
import Badges from '@/components/Badges'
import Pagination from '@/components/Pagination'
import ConfirmSubmit from '@/components/ConfirmSubmit'
import GenerateButton from '@/components/GenerateButton'
import { NOTICES } from '@/lib/notices'
import { parseFilters, filterItems } from '@/lib/filter'
import { paginate } from '@/lib/paginate'
import { addQuestion, deleteQuestion, deleteProject, generateQuestions } from '../actions'

export const metadata = { title: 'Project' }
export const maxDuration = 60

const field =
  'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

export default async function ProjectPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id
  if (!uid || !ObjectId.isValid(id)) notFound()

  const db = await getDb()
  const project = await db.collection('projects').findOne({ _id: new ObjectId(id), userId: uid })
  if (!project) notFound()

  const nextAt = project.lastGeneratedAt
    ? new Date(project.lastGeneratedAt.getTime() + 24 * 60 * 60 * 1000)
    : null
  const waiting = !!nextAt && nextAt > new Date()

  const rows = await db.collection('projectQuestions')
    .find({ projectId: id, userId: uid })
    .sort({ createdAt: -1 })
    .toArray()
  const all = rows.map((r) => ({
    id: String(r._id), question: r.question, answer: r.answer, level: r.level, origin: r.origin,
  }))

  const { level, origin } = parseFilters(sp)
  const list = filterItems(all, { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)
  const basePath = `/projects/${id}`

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/projects" className="text-sm text-[color:var(--muted)] hover:underline">← All projects</Link>

      <header className="mb-6 mt-2">
        <h1 className="text-3xl font-bold gradient-text">{project.name}</h1>
        {project.role && <p className="text-sm text-[color:var(--muted)]">{project.role}</p>}
        {project.description && <p className="mt-2 text-sm">{project.description}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.techStack.map((t) => (
            <span key={t} className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs">{t}</span>
          ))}
        </div>
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm underline">
            View on GitHub ↗
          </a>
        )}
      </header>

      {NOTICES[sp.notice] && <p className="card mb-4 p-3 text-sm">{NOTICES[sp.notice]}</p>}

      <form action={generateQuestions} className="card mb-6 flex flex-col gap-2 p-4">
        <input type="hidden" name="projectId" value={id} />
        <div className="flex flex-wrap items-center gap-3">
          <GenerateButton disabled={waiting}>Generate interview questions</GenerateButton>
          <span className="text-xs text-[color:var(--muted)]">
            {waiting
              ? `Next generation available ${nextAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}`
              : 'Once per project every 24 hours.'}
          </span>
        </div>
        <p className="text-xs text-[color:var(--muted)]">
          Drafts are written from your README and description by AI. Edit them to match what you really built. Free-tier AI prompts may be used by Google, so keep private details out.
        </p>
      </form>

      <FilterBar basePath={basePath} level={level} origin={origin} />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} questions</p>

      <div className="space-y-3">
        {items.map((q) => (
          <details key={q.id} className="card group p-4">
            <summary className="flex cursor-pointer list-none flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <span className="flex min-w-0 items-start gap-2 font-semibold">
                <span className="mt-1 text-xs transition group-open:rotate-180">▾</span>
                <span>{q.question}</span>
              </span>
              <Badges item={q} />
            </summary>
            <div className="mt-4">
              <div className="md"><ReactMarkdown>{q.answer}</ReactMarkdown></div>
              <form action={deleteQuestion} className="mt-3">
                <input type="hidden" name="id" value={q.id} />
                <input type="hidden" name="projectId" value={id} />
                <ConfirmSubmit message="Delete this question?" className="text-xs text-rose-400 hover:underline">Delete question</ConfirmSubmit>
              </form>
            </div>
          </details>
        ))}
        {items.length === 0 && <p className="text-[color:var(--muted)]">No questions match. Generate some above, or add one below.</p>}
      </div>

      <Pagination basePath={basePath} level={level} origin={origin} page={page} pages={pages} />

      <form action={addQuestion} className="card mt-8 space-y-3 p-5">
        <h2 className="font-semibold">Add a question</h2>
        <input type="hidden" name="projectId" value={id} />
        <input name="question" required maxLength={500} placeholder="e.g. Why did you choose Redux Toolkit here?" className={field} />
        <select name="level" defaultValue="" className={field}>
          <option value="">No level</option>
          <option>Beginner</option>
          <option>Mid</option>
          <option>Senior</option>
        </select>
        <textarea name="answer" required maxLength={5000} rows={5} placeholder="Your answer (Markdown works)" className={field} />
        <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">Add question</button>
      </form>

      <form action={deleteProject} className="mt-10">
        <input type="hidden" name="id" value={id} />
        <ConfirmSubmit message="Delete this project and all its questions?" className="text-sm text-rose-400 hover:underline">Delete this project</ConfirmSubmit>
      </form>
    </main>
  )
}