import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import { STATUSES, STATUS_LABEL, TONE } from '@/lib/applications'
import ApplicationForm from '@/components/ApplicationForm'
import ConfirmSubmit from '@/components/ConfirmSubmit'
import { updateApplication, setStatus, addRound, deleteRound, deleteApplication } from '../actions'

export const metadata = { title: 'Application' }

const field = 'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

export default async function ApplicationPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id
  if (!uid || !ObjectId.isValid(id)) notFound()

  const db = await getDb()
  const app = await db.collection('applications').findOne({ _id: new ObjectId(id), userId: uid })
  if (!app) notFound()

  const rounds = [...(app.rounds || [])].sort((a, b) => (a.date || '9999') < (b.date || '9999') ? -1 : 1)

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/applications" className="text-sm text-[color:var(--muted)] hover:underline">← All applications</Link>

      <header className="mb-6 mt-2">
        <h1 className="text-3xl font-bold gradient-text">{app.company}</h1>
        {app.role && <p className="text-[color:var(--muted)]">{app.role}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className={`rounded-full border border-[color:var(--line)] px-3 py-1 ${TONE[app.status]}`}>{STATUS_LABEL[app.status]}</span>
          {app.appliedDate && <span className="text-[color:var(--muted)]">Applied {app.appliedDate}</span>}
          {app.nextDate && <span className="text-[color:var(--muted)]">Next: {app.nextLabel || 'date'} · {app.nextDate}</span>}
          {app.jobUrl && <a href={app.jobUrl} target="_blank" rel="noreferrer noopener" className="underline">Job posting ↗</a>}
        </div>
      </header>

      {sp.saved === '1' && <p className="card mb-4 p-3 text-sm">Saved.</p>}

      <form action={setStatus} className="card mb-6 flex flex-wrap items-center gap-3 p-4">
        <input type="hidden" name="id" value={id} />
        <label className="text-sm text-[color:var(--muted)]" htmlFor="status">Move to</label>
        <select id="status" name="status" defaultValue={app.status} className={`${field} w-auto`}>
          {STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button className="rounded-lg border border-[color:var(--line)] px-3 py-2 text-sm hover:border-[color:var(--accent)]">Update status</button>
      </form>

      {app.notes && (
        <section className="card mb-6 p-5">
          <h2 className="mb-2 font-semibold">Notes</h2>
          <p className="whitespace-pre-wrap text-sm">{app.notes}</p>
        </section>
      )}

      <section className="mb-6">
        <h2 className="mb-3 font-semibold">Rounds</h2>
        <div className="space-y-3">
          {rounds.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{r.name}</div>
                  {r.date && <div className="text-xs text-[color:var(--muted)]">{r.date}</div>}
                </div>
                <form action={deleteRound}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="roundId" value={r.id} />
                  <ConfirmSubmit message="Delete this round?" className="text-xs text-rose-400 hover:underline">Delete</ConfirmSubmit>
                </form>
              </div>
              {r.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-[color:var(--muted)]">{r.notes}</p>}
            </div>
          ))}
          {rounds.length === 0 && <p className="text-sm text-[color:var(--muted)]">No rounds yet. Log each round and the questions they asked.</p>}
        </div>

        <form action={addRound} className="card mt-3 space-y-3 p-4">
          <input type="hidden" name="id" value={id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="name" required maxLength={80} placeholder="Round name, e.g. Technical interview" className={field} />
            <input type="date" name="date" className={`${field} [color-scheme:dark]`} />
          </div>
          <textarea name="notes" rows={3} maxLength={2000} placeholder="Questions asked, what went well, what to improve" className={field} />
          <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">Add round</button>
        </form>
      </section>

      <details className="mb-6">
        <summary className="cursor-pointer text-sm underline">Edit details</summary>
        <div className="mt-3">
          <ApplicationForm action={updateApplication} app={app} id={id} submitLabel="Save changes" />
        </div>
      </details>

      <form action={deleteApplication}>
        <input type="hidden" name="id" value={id} />
        <ConfirmSubmit message="Delete this application and its rounds?" className="text-sm text-rose-400 hover:underline">Delete application</ConfirmSubmit>
      </form>
    </main>
  )
}