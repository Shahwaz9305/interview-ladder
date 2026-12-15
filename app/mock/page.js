import Link from 'next/link'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import { levels } from '@/data/topics'
import theory from '@/data/theory.json'
import output from '@/data/output.json'

export const metadata = { title: 'Mock interview' }

const TOPIC_LABEL = { javascript: 'JavaScript', react: 'React', node: 'Node & MongoDB', dsa: 'DSA', weak: 'Weak areas' }
const field =
  'w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm'

export default async function MockPage() {
  const available = [...new Set([...theory, ...output].map((x) => x.topic))]

  const session = await auth()
  const uid = session?.user?.id
  let history = []
  if (uid) {
    const db = await getDb()
    history = await db.collection('mockSessions').find({ userId: uid }).sort({ at: -1 }).limit(5).toArray()
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Mock interview</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">
        Random questions against a timer. Answer out loud or type, reveal the answer, then rate yourself.
      </p>

      <form action="/mock/run" method="get" className="card space-y-4 p-5">
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Topic</span>
          <select name="topic" className={field}>
            {available.map((t) => <option key={t} value={t}>{TOPIC_LABEL[t] || t}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[color:var(--muted)]">Level</span>
          <select name="level" defaultValue="any" className={field}>
            <option value="any">Any level</option>
            {levels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-[color:var(--muted)]">Questions</span>
            <select name="count" defaultValue="10" className={field}>
              <option>5</option><option>10</option><option>15</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-[color:var(--muted)]">Time per question</span>
            <select name="minutes" defaultValue="2" className={field}>
              <option value="0">No timer</option>
              <option value="1">1 minute</option>
              <option value="2">2 minutes</option>
              <option value="3">3 minutes</option>
              <option value="5">5 minutes</option>
            </select>
          </label>
        </div>
        <button className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white">
          Start mock interview
        </button>
      </form>

      <section className="mt-8">
        <h2 className="mb-3 font-semibold">Recent sessions</h2>
        {!uid ? (
          <p className="text-sm text-[color:var(--muted)]">Sign in to keep a history of your sessions.</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-[color:var(--muted)]">No sessions yet.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={String(h._id)} className="card flex items-center justify-between p-3 text-sm">
                <span>
                  {TOPIC_LABEL[h.topic] || h.topic} · {h.level === 'any' ? 'Any level' : h.level} · {h.count} questions
                </span>
                <span className="text-[color:var(--muted)]">
                  <strong className="text-[color:var(--foreground)]">{h.score}%</strong>{' · '}
                  {h.at.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}