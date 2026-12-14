import { THEMES } from '@/lib/behavioral'

const field =
  'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

export default function StoryForm({ action, story = {}, id, submitLabel }) {
  const themes = story.themes || []
  return (
    <form action={action} className="card space-y-4 p-5">
      {id && <input type="hidden" name="id" value={id} />}

      <input name="title" required maxLength={100} defaultValue={story.title || ''}
        placeholder="Short title, e.g. Fixing the checkout bug before launch" className={field} />

      <fieldset>
        <legend className="mb-2 text-xs uppercase tracking-wide text-[color:var(--muted)]">Themes this story answers</legend>
        <div className="flex flex-wrap gap-2">
          {THEMES.map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2 rounded-full border border-[color:var(--line)] px-3 py-1 text-sm">
              <input type="checkbox" name="themes" value={key} defaultChecked={themes.includes(key)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Situation: the context, briefly</span>
        <textarea name="situation" rows={3} maxLength={2000} defaultValue={story.situation || ''} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Task: what you were responsible for</span>
        <textarea name="task" rows={2} maxLength={2000} defaultValue={story.task || ''} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Action: what YOU did, step by step *</span>
        <textarea name="action" required rows={5} maxLength={2000} defaultValue={story.action || ''} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">Result: the outcome, with numbers if you honestly have them *</span>
        <textarea name="result" required rows={3} maxLength={2000} defaultValue={story.result || ''} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[color:var(--muted)]">What you learned (optional)</span>
        <textarea name="learned" rows={2} maxLength={1000} defaultValue={story.learned || ''} className={field} />
      </label>

      <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">{submitLabel}</button>
    </form>
  )
}