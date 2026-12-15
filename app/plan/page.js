import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { THEME_KEYS } from '@/lib/behavioral'
import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import ConfirmSubmit from '@/components/ConfirmSubmit'
import { savePlan, deletePlan } from './actions'

export const metadata = { title: 'Interview plan' }

const TZ = 'Asia/Kolkata' // same as the dashboard
const TOPIC_LABEL = { javascript: 'JavaScript', react: 'React', node: 'Node & MongoDB', dsa: 'DSA' }
const NOTICES = {
  baddate: 'Choose a valid interview date.',
  past: 'That date has already passed. Choose a date from today onwards.',
  notopics: 'Pick at least one topic.',
}
const field = 'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

// study items: key -> topic, and totals per topic
const topicOf = {}
const total = {}
for (const [section, list] of Object.entries({ theory, code, output })) {
  for (const x of list) {
    topicOf[`${section}:${x.id}`] = x.topic
    total[x.topic] = (total[x.topic] || 0) + 1
  }
}
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000)

function Bar({ value }) {
  return (
    <div className="h-2 w-full rounded bg-[color:var(--line)]">
      <div className="h-2 rounded bg-[color:var(--accent)]" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  )
}

function PlanForm({ plan, today }) {
  return (
    <form action={savePlan} className="card space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Interview date</span>
          <input type="date" name="date" required min={today} defaultValue={plan?.interviewDate || ''} className={`${field} [color-scheme:dark]`} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Company (optional)</span>
          <input name="company" maxLength={60} defaultValue={plan?.company || ''} placeholder="e.g. Acme Corp" className={field} />
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 text-xs uppercase tracking-wide text-[color:var(--muted)]">Topics to prepare</legend>
        <div className="flex flex-wrap gap-2">
          {Object.keys(total).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2 rounded-full border border-[color:var(--line)] px-3 py-1 text-sm">
              <input type="checkbox" name="topics" value={t} defaultChecked={plan?.topics?.includes(t)} />
              {TOPIC_LABEL[t] || t}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
        {plan ? 'Update plan' : 'Create plan'}
      </button>
    </form>
  )
}

export default async function PlanPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Interview plan</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to plan your preparation around an interview date.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/plan' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ })
  const db = await getDb()
  const plan = await db.collection('plans').findOne({ _id: uid })
  const notice = NOTICES[sp.notice]

  const days = plan ? daysBetween(today, plan.interviewDate) : null
  const active = plan && days >= 0

  if (!active) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-1 text-3xl font-bold gradient-text">Interview plan</h1>
        <p className="mb-6 text-sm text-[color:var(--muted)]">
          {plan ? 'Your last interview date has passed. Set a new one.' : 'Set a date and topics, and get a daily target.'}
        </p>
        {notice && <p className="card mb-4 p-3 text-sm">{notice}</p>}
        <PlanForm plan={null} today={today} />
      </main>
    )
  }

  const [progress, dueCount, stories] = await Promise.all([
    db.collection('progress').find({ userId: uid, section: { $in: ['theory', 'code', 'output'] } }).project({ key: 1, day: 1 }).toArray(),
    db.collection('reviews').countDocuments({ userId: uid, dueDay: { $lte: today } }),
    db.collection('stories').find({ userId: uid }).project({ themes: 1 }).toArray(),
  ])

  const chosen = new Set(plan.topics)
  const doneBy = {}
  let doneToday = 0
  for (const p of progress) {
    const t = topicOf[p.key]
    if (!chosen.has(t)) continue
    doneBy[t] = (doneBy[t] || 0) + 1
    if (p.day === today) doneToday++
  }

  const totalAll = plan.topics.reduce((a, t) => a + (total[t] || 0), 0)
  const doneAll = plan.topics.reduce((a, t) => a + (doneBy[t] || 0), 0)
  const remaining = Math.max(0, totalAll - doneAll)
  const workDays = days > 2 ? days - 1 : Math.max(1, days) // keep the last day for revision
  const perDay = remaining === 0 ? 0 : Math.ceil(remaining / workDays)
  const heavy = perDay > 30

  const covered = new Set(stories.flatMap((s) => s.themes || []).filter((t) => THEME_KEYS.includes(t)))
  const mockToday = days <= 3 || days % 3 === 0
  const firstTopic = plan.topics.find((t) => (doneBy[t] || 0) < (total[t] || 0)) || plan.topics[0]

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Interview plan</h1>
      {notice && <p className="card my-3 p-3 text-sm">{notice}</p>}

      <div className="card mb-6 mt-4 p-5">
        <div className="text-5xl font-bold">{days === 0 ? 'Today' : days}</div>
        <div className="text-sm text-[color:var(--muted)]">
          {days === 0 ? 'is your interview day.' : days === 1 ? 'day to go' : 'days to go'}
          {plan.company ? ` · ${plan.company}` : ''} · {plan.interviewDate}
        </div>
      </div>

      <section className="card mb-6 p-5">
        <h2 className="mb-3 font-semibold">Today</h2>
        <ul className="space-y-4 text-sm">
          <li>
            <div className="mb-1 flex justify-between">
              <span>{perDay === 0 ? '✓ Everything in your topics is done. Spend the time on reviews and mocks.' : `Study ${perDay} new questions`}</span>
              {perDay > 0 && <span className="text-[color:var(--muted)]">{doneToday} / {perDay} done today</span>}
            </div>
            {perDay > 0 && <Bar value={(doneToday / perDay) * 100} />}
            {perDay > 0 && (
              <Link href={`/theory/${firstTopic}`} className="mt-2 inline-block text-xs underline">Open {TOPIC_LABEL[firstTopic] || firstTopic}</Link>
            )}
            {heavy && <p className="mt-2 text-xs text-amber-400">That is a lot per day. Consider fewer topics, or move the date.</p>}
          </li>
          <li>
            {dueCount === 0 ? '✓ No reviews due.' : <>Review <strong>{dueCount}</strong> due questions. <Link href="/review" className="underline">Start review</Link></>}
          </li>
          {mockToday && (
            <li>Do a timed mock interview today. <Link href="/mock" className="underline">Start a mock</Link></li>
          )}
          {covered.size < 4 && (
            <li>You have stories for {covered.size} of {THEME_KEYS.length} behavioural themes. Aim for 4 or more. <Link href="/stories" className="underline">Write a story</Link></li>
          )}
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="mb-3 font-semibold">Topic progress</h2>
        <div className="space-y-3">
          {plan.topics.map((t) => {
            const d = doneBy[t] || 0
            const tot = total[t] || 0
            return (
              <div key={t} className="card p-4">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium">{TOPIC_LABEL[t] || t}</span>
                  <span className="text-[color:var(--muted)]">{d}/{tot}</span>
                </div>
                <Bar value={tot ? (d / tot) * 100 : 0} />
              </div>
            )
          })}
        </div>
      </section>

      <details className="mb-6">
        <summary className="cursor-pointer text-sm underline">Change date or topics</summary>
        <div className="mt-3"><PlanForm plan={plan} today={today} /></div>
      </details>

      <form action={deletePlan}>
        <ConfirmSubmit message="Remove your interview plan?" className="text-sm text-rose-400 hover:underline">Remove plan</ConfirmSubmit>
      </form>
    </main>
  )
}