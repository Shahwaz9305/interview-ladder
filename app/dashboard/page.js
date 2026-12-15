import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import quiz from '@/data/quiz.json'
import { getWeakKeys } from '@/lib/weak'

export const metadata = { title: 'Dashboard' }

const SECTIONS = { theory, code, output, quiz }
const SECTION_LABEL = { theory: 'Theory', code: 'Code', output: 'Output', quiz: 'Quiz' }
const TOPIC_LABEL = { javascript: 'JavaScript', react: 'React', node: 'Node & MongoDB', dsa: 'DSA' }
const TZ = 'Asia/Kolkata' // change if you live elsewhere
const dayStr = (d) => d.toLocaleDateString('en-CA', { timeZone: TZ })
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

function Bar({ value }) {
  return (
    <div className="h-2 w-full rounded bg-[color:var(--line)]">
      <div className="h-2 rounded bg-[color:var(--accent)]" style={{ width: `${value}%` }} />
    </div>
  )
}

export default async function Dashboard() {
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Dashboard</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to save your progress and see your statistics.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/dashboard' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const db = await getDb()
  const [prog, att] = await Promise.all([
    db.collection('progress').find({ userId: uid }).toArray(),
    db.collection('attempts').find({ userId: uid }).sort({ at: 1 }).toArray(),
  ])

  // index of every item: key -> info, plus totals per topic/section
  const index = {}
  const totals = {}
  for (const [section, list] of Object.entries(SECTIONS)) {
    for (const x of list) {
      index[`${section}:${x.id}`] = { section, topic: x.topic, label: x.question || x.title || `${SECTION_LABEL[section]} item` }
      totals[x.topic] ??= {}
      totals[x.topic][section] = (totals[x.topic][section] || 0) + 1
    }
  }

  // done counts
  const done = {}
  let doneAll = 0
  for (const p of prog) {
    const info = index[p.key]
    if (!info) continue
    done[info.topic] ??= {}
    done[info.topic][info.section] = (done[info.topic][info.section] || 0) + 1
    doneAll++
  }
  const totalAll = Object.keys(index).length

  // quiz accuracy + latest result per question
  const acc = {}
  const latest = new Map()
  for (const a of att) {
    const info = index[a.key]
    if (!info) continue
    acc[info.topic] ??= { total: 0, correct: 0 }
    acc[info.topic].total++
    if (a.correct) acc[info.topic].correct++
    latest.set(a.key, a.correct)
  }
  const wrong = [...latest.entries()].filter(([, ok]) => !ok).map(([k]) => ({ key: k, ...index[k] })).slice(0, 10)
  const attTotal = att.length
  const attCorrect = att.filter((a) => a.correct).length
  const dueCount = await db.collection('reviews').countDocuments({ userId: uid, dueDay: { $lte: dayStr(new Date()) } })
  const plan = await db.collection('plans').findOne({ _id: uid })
  const planDays = plan
  ? Math.round((Date.parse(`${plan.interviewDate}T00:00:00Z`) - Date.parse(`${dayStr(new Date())}T00:00:00Z`)) / 86400000)
  : null

  const weakKeys = await getWeakKeys(db, uid)
const weakTopic = Object.entries(acc)
  .filter(([, a]) => a.total >= 3)
  .map(([t, a]) => ({ t, p: pct(a.correct, a.total) }))
  .sort((a, b) => a.p - b.p)[0]

  // streak and last 7 days
  const perDay = {}
  for (const e of [...prog, ...att]) if (e.day) perDay[e.day] = (perDay[e.day] || 0) + 1
  const cur = new Date()
  if (!perDay[dayStr(cur)]) cur.setDate(cur.getDate() - 1)
  let streak = 0
  while (perDay[dayStr(cur)]) { streak++; cur.setDate(cur.getDate() - 1) }

  const week = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const key = dayStr(d)
    week.push({ key, label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: TZ }), n: perDay[key] || 0 })
  }
  const maxDay = Math.max(1, ...week.map((w) => w.n))

  const last = [...prog].filter((p) => index[p.key]).sort((a, b) => b.at - a.at)[0]
  const lastInfo = last && index[last.key]
  const topicList = Object.keys(totals)

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Dashboard</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">Signed in as {session.user.name}</p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4"><div className="text-2xl font-bold">{doneAll}</div><div className="text-xs text-[color:var(--muted)]">of {totalAll} done</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{pct(doneAll, totalAll)}%</div><div className="text-xs text-[color:var(--muted)]">overall progress</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{attTotal ? pct(attCorrect, attTotal) + '%' : '—'}</div><div className="text-xs text-[color:var(--muted)]">quiz accuracy ({attTotal} answers)</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{streak}</div><div className="text-xs text-[color:var(--muted)]">day streak</div></div>
      </div>
      <Link href="/plan" className="card mb-6 block p-4 hover:border-[color:var(--accent)]">
        {planDays !== null && planDays >= 0 ? (
          <>
            <div className="text-2xl font-bold">{planDays === 0 ? 'Interview today' : `${planDays} ${planDays === 1 ? 'day' : 'days'} to your interview`}</div>
            <div className="text-xs text-[color:var(--muted)]">{plan.company ? `${plan.company} · ` : ''}See today&apos;s plan →</div>
          </>
        ) : (
          <div className="text-sm">Set an interview date to get a daily study plan →</div>
        )}
      </Link>
      <Link href="/weak" className="card mb-6 block p-4 hover:border-[color:var(--accent)]">
        <div className="text-2xl font-bold">{weakKeys.length}</div>
        <div className="text-xs text-[color:var(--muted)]">
          questions you missed or were unsure about. Practise weak areas →
          {weakTopic && ` Weakest topic: ${TOPIC_LABEL[weakTopic.t] || weakTopic.t} (${weakTopic.p}% quiz accuracy)`}
        </div>
      </Link>
      <Link href="/review" className="card mb-6 block p-4 hover:border-[color:var(--accent)]">
        <div className="text-2xl font-bold">{dueCount}</div>
        <div className="text-xs text-[color:var(--muted)]">questions due for review today. Start a session →</div>
      </Link>

      {lastInfo && (
        <Link href={`/${lastInfo.section}/${lastInfo.topic}`} className="card mb-6 block p-4 hover:border-[color:var(--accent)]">
          <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">Continue where you left off</div>
          <div className="mt-1 font-medium">{lastInfo.label}</div>
          <div className="text-sm text-[color:var(--muted)]">{TOPIC_LABEL[lastInfo.topic] || lastInfo.topic} · {SECTION_LABEL[lastInfo.section]}</div>
        </Link>
      )}

      <section className="card mb-6 p-5">
        <h2 className="mb-3 font-semibold">Last 7 days</h2>
        <div className="flex h-28 items-end gap-2">
          {week.map((w) => (
            <div key={w.key} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs text-[color:var(--muted)]">{w.n || ''}</span>
              <div className="w-full rounded bg-[color:var(--accent)]" style={{ height: `${(w.n / maxDay) * 100}%`, minHeight: w.n ? 4 : 2, opacity: w.n ? 1 : 0.25 }} />
              <span className="text-xs text-[color:var(--muted)]">{w.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6 space-y-3">
        <h2 className="font-semibold">By topic</h2>
        {topicList.map((t) => {
          const d = Object.values(done[t] || {}).reduce((a, b) => a + b, 0)
          const tot = Object.values(totals[t]).reduce((a, b) => a + b, 0)
          const a = acc[t]
          return (
            <div key={t} className="card p-4">
              <div className="mb-2 flex items-baseline justify-between">
                <Link href={`/theory/${t}`} className="font-medium hover:underline">{TOPIC_LABEL[t] || t}</Link>
                <span className="text-sm text-[color:var(--muted)]">{d}/{tot} · {pct(d, tot)}%</span>
              </div>
              <Bar value={pct(d, tot)} />
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[color:var(--muted)]">
                {Object.keys(totals[t]).map((s) => (
                  <span key={s}>{SECTION_LABEL[s]}: {(done[t] || {})[s] || 0}/{totals[t][s]}</span>
                ))}
                {a && <span>Quiz accuracy: {pct(a.correct, a.total)}% ({a.total} answers)</span>}
              </div>
            </div>
          )
        })}
      </section>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">Quiz questions to retry</h2>
        {wrong.length === 0 ? (
          <p className="text-sm text-[color:var(--muted)]">No wrong answers yet, or nothing answered since tracking started.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {wrong.map((w) => (
              <li key={w.key}>
                <Link href={`/quiz/${w.topic}`} className="hover:underline">{w.label}</Link>
                <span className="text-[color:var(--muted)]"> · {TOPIC_LABEL[w.topic] || w.topic}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}