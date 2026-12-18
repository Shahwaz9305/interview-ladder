import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import quiz from '@/data/quiz.json'
import { getWeakKeys } from '@/lib/weak'
import { topics } from '@/data/topics'
import { TOPIC_LABEL } from '@/lib/topicLabels'
import ContinueReading from '@/components/ContinueReading'
import Ring from '@/components/dash/Ring'
import CountUp from '@/components/dash/CountUp'
import WeekChart from '@/components/dash/WeekChart'
import Heatmap from '@/components/dash/Heatmap'

export const metadata = { title: 'Dashboard' }

const SECTIONS = { theory, code, output, quiz }
const SECTION_LABEL = { theory: 'Theory', code: 'Code', output: 'Output', quiz: 'Quiz' }
const TZ = 'Asia/Kolkata' // change if you live elsewhere
const dayStr = (d) => d.toLocaleDateString('en-CA', { timeZone: TZ })
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

function Stat({ i, value, suffix, label, children }) {
  return (
    <div className="card dash-in p-4" style={{ '--i': i }}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-3xl font-bold"><CountUp value={value} suffix={suffix} /></div>
        {children}
      </div>
      <div className="mt-1 text-xs text-[color:var(--muted)]">{label}</div>
    </div>
  )
}

export default async function Dashboard() {
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <ContinueReading />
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
  const accuracy = pct(attCorrect, attTotal)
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

  // streak, last 7 days, last 28 days
  const perDay = {}
  for (const e of [...prog, ...att]) if (e.day) perDay[e.day] = (perDay[e.day] || 0) + 1
  const cur = new Date()
  if (!perDay[dayStr(cur)]) cur.setDate(cur.getDate() - 1)
  let streak = 0
  while (perDay[dayStr(cur)]) { streak++; cur.setDate(cur.getDate() - 1) }

  const lastDays = (n) => {
    const out = []
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = dayStr(d)
      out.push({ key, label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: TZ }), n: perDay[key] || 0 })
    }
    return out
  }
  const week = lastDays(7)
  const month = lastDays(28)
  const weekTotal = week.reduce((a, w) => a + w.n, 0)
  const activeDays = month.filter((d) => d.n).length

  const last = [...prog].filter((p) => index[p.key]).sort((a, b) => b.at - a.at)[0]
  const lastInfo = last && index[last.key]
  const topicList = topics.map((t) => t.slug)
  const overall = pct(doneAll, totalAll)

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <ContinueReading />

      <header className="dash-in mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-sm text-[color:var(--muted)]">Signed in as {session.user.name}</p>
        </div>
        {streak > 0 && (
          <div className="card px-3 py-1.5 text-sm">
            <span className="dash-flame" aria-hidden="true">🔥</span> {streak}-day streak
          </div>
        )}
      </header>

      {/* hero: overall ring + stat tiles */}
      <section className="mb-6 grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="card dash-in flex flex-col items-center justify-center gap-3 p-6" style={{ '--i': 0 }}>
          <Ring value={overall} size={150} stroke={14} label="Overall progress">
            <div>
              <div className="text-3xl font-bold"><CountUp value={overall} suffix="%" /></div>
              <div className="text-xs text-[color:var(--muted)]">overall</div>
            </div>
          </Ring>
          <p className="text-sm text-[color:var(--muted)]">{doneAll} of {totalAll} items done</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat i={1} value={weekTotal} label="items this week" />
          <Stat i={2} value={activeDays} suffix="/28" label="active days this month" />
          <Stat i={3} value={accuracy} suffix="%" label={`quiz accuracy (${attTotal} answers)`}>
            {attTotal > 0 && <Ring value={accuracy} size={44} stroke={6} color="var(--accent)" label="Quiz accuracy" />}
          </Stat>
          <Link href="/review" className="dash-lift card dash-in block p-4" style={{ '--i': 4 }}>
            <div className="text-3xl font-bold"><CountUp value={dueCount} /></div>
            <div className="mt-1 text-xs text-[color:var(--muted)]">due for review today. Start →</div>
          </Link>
          <Link href="/weak" className="dash-lift card dash-in block p-4" style={{ '--i': 5 }}>
            <div className="text-3xl font-bold"><CountUp value={weakKeys.length} /></div>
            <div className="mt-1 text-xs text-[color:var(--muted)]">
              weak questions. Practise →
              {weakTopic && ` Weakest: ${TOPIC_LABEL[weakTopic.t] || weakTopic.t} (${weakTopic.p}%)`}
            </div>
          </Link>
          <Link href="/plan" className="dash-lift card dash-in block p-4" style={{ '--i': 6 }}>
            {planDays !== null && planDays >= 0 ? (
              <>
                <div className="text-3xl font-bold"><CountUp value={planDays} /></div>
                <div className="mt-1 text-xs text-[color:var(--muted)]">
                  {planDays === 1 ? 'day' : 'days'} to your interview{plan.company ? ` · ${plan.company}` : ''}. Plan →
                </div>
              </>
            ) : (
              <div className="text-sm">Set an interview date to get a daily study plan →</div>
            )}
          </Link>
        </div>
      </section>

      {/* graphs */}
      <section className="mb-6 grid gap-4 md:grid-cols-[1fr_280px]">
        <div className="card dash-in p-5" style={{ '--i': 3 }}>
          <h2 className="mb-2 font-semibold">Last 7 days</h2>
          <WeekChart week={week} />
        </div>
        <div className="card dash-in p-5" style={{ '--i': 4 }}>
          <h2 className="mb-3 font-semibold">Last 28 days</h2>
          <Heatmap days={month} />
          <p className="mt-3 text-xs text-[color:var(--muted)]">Brighter square = more items that day.</p>
        </div>
      </section>

      {lastInfo && (
        <Link href={`/${lastInfo.section}/${lastInfo.topic}`} className="dash-lift card dash-in mb-6 block p-4" style={{ '--i': 5 }}>
          <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">Last item you completed</div>
          <div className="mt-1 font-medium">{lastInfo.label}</div>
          <div className="text-sm text-[color:var(--muted)]">{TOPIC_LABEL[lastInfo.topic] || lastInfo.topic} · {SECTION_LABEL[lastInfo.section]}</div>
        </Link>
      )}

      {/* by topic */}
      <section className="mb-6">
        <h2 className="mb-3 font-semibold">By topic</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {topicList.map((t, ti) => {
            const tt = totals[t] || {}
            const d = Object.values(done[t] || {}).reduce((a, b) => a + b, 0)
            const tot = Object.values(tt).reduce((a, b) => a + b, 0)
            const a = acc[t]
            return (
              <div key={t} className="card dash-in p-4" style={{ '--i': ti }}>
                <div className="flex items-center gap-4">
                  <Ring value={pct(d, tot)} size={72} stroke={8} label={TOPIC_LABEL[t] || t}>
                    <span className="text-sm font-semibold">{pct(d, tot)}%</span>
                  </Ring>
                  <div className="min-w-0 flex-1">
                    <Link href={`/theory/${t}`} className="font-medium hover:underline">{TOPIC_LABEL[t] || t}</Link>
                    <div className="text-xs text-[color:var(--muted)]">
                      {tot === 0 ? 'Questions coming soon' : `${d}/${tot} done${a ? ` · quiz ${pct(a.correct, a.total)}%` : ''}`}
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  {Object.keys(tt).map((s, si) => {
                    const dn = (done[t] || {})[s] || 0
                    return (
                      <div key={s} className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
                        <span className="w-12 shrink-0">{SECTION_LABEL[s]}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded bg-[color:var(--line)]">
                          <div className="dash-fill h-full rounded bg-[color:var(--accent)]" style={{ width: `${pct(dn, tt[s])}%`, '--i': ti + si }} />
                        </div>
                        <span className="w-14 shrink-0 text-right">{dn}/{tt[s]}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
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