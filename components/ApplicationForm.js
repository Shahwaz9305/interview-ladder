import { STATUSES } from '@/lib/applications'

const field = 'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'
const date = `${field} [color-scheme:dark]`

export default function ApplicationForm({ action, app = {}, id, submitLabel }) {
  return (
    <form action={action} className="card space-y-4 p-5">
      {id && <input type="hidden" name="id" value={id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Company *</span>
          <input name="company" required maxLength={80} defaultValue={app.company || ''} className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Role</span>
          <input name="role" maxLength={100} defaultValue={app.role || ''} placeholder="e.g. Frontend Developer" className={field} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Status</span>
          <select name="status" defaultValue={app.status || 'applied'} className={field}>
            {STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Applied on</span>
          <input type="date" name="appliedDate" defaultValue={app.appliedDate || ''} className={date} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Next date (interview or follow-up)</span>
          <input type="date" name="nextDate" defaultValue={app.nextDate || ''} className={date} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">What happens then</span>
          <input name="nextLabel" maxLength={80} defaultValue={app.nextLabel || ''} placeholder="e.g. Technical round, or Follow up" className={field} />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Job posting link</span>
        <input name="jobUrl" maxLength={500} defaultValue={app.jobUrl || ''} placeholder="https://…" className={field} />
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Notes</span>
        <textarea name="notes" rows={4} maxLength={3000} defaultValue={app.notes || ''} className={field} />
      </label>

      <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">{submitLabel}</button>
    </form>
  )
}