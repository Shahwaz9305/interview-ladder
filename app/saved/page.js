import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import quiz from '@/data/quiz.json'
import RemoveSaved from '@/components/RemoveSaved'
import { TOPIC_LABEL as TOPIC } from '@/lib/topicLabels'

export const metadata = { title: 'Saved questions' }

const DATA = { theory, code, output, quiz }
const LABEL = { theory: 'Theory', code: 'Code', output: 'Output', quiz: 'Quiz' }
const TOPIC = { javascript: 'JavaScript', react: 'React', node: 'Node & MongoDB', dsa: 'DSA' }

const index = {}
for (const [section, list] of Object.entries(DATA)) {
  for (const x of list) index[`${section}:${x.id}`] = { section, item: x }
}

const pre = 'mt-2 overflow-x-auto rounded-lg bg-[color:var(--code)] p-3 text-sm'

function titleOf(section, x) {
  if (section === 'theory' || section === 'quiz') return x.question
  if (section === 'code') return x.title
  return 'What is the output?'
}

function Body({ section, x }) {
  if (section === 'theory') {
    return x.format === 'markdown'
      ? <div className="md"><ReactMarkdown>{x.answer}</ReactMarkdown></div>
      : <p className="text-sm">{x.answer}</p>
  }
  if (section === 'code') {
    return (<><p className="text-sm text-[color:var(--muted)]">{x.use}</p><pre className={pre}><code>{x.code}</code></pre></>)
  }
  if (section === 'output') {
    return (
      <>
        <pre className={pre}><code>{x.code}</code></pre>
        <p className="mt-2 text-xs uppercase tracking-wide text-[color:var(--muted)]">Output</p>
        <pre className={pre}><code>{x.answer}</code></pre>
        <p className="mt-2 text-sm text-[color:var(--muted)]">{x.why}</p>
      </>
    )
  }
  return (
    <>
      {x.code && <pre className={pre}><code>{x.code}</code></pre>}
      <p className="mt-2 text-sm"><strong>Answer:</strong> {x.options[x.correct]}</p>
      <p className="mt-1 text-sm text-[color:var(--muted)]">{x.why}</p>
    </>
  )
}

export default async function SavedPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Saved</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to see the questions you saved.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/saved' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const db = await getDb()
  const rows = await db.collection('saved').find({ userId: uid }).sort({ updatedAt: -1, at: -1 }).toArray()
  const entries = rows.filter((r) => index[r.key])

  const counts = {}
  for (const r of entries) counts[r.section] = (counts[r.section] || 0) + 1
  const filter = DATA[sp.section] ? sp.section : ''
  const shown = filter ? entries.filter((r) => r.section === filter) : entries

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Saved</h1>
      <p className="mb-5 text-sm text-[color:var(--muted)]">Only you can see your saved questions and notes.</p>

      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        <Link href="/saved" className={`rounded-full border px-3 py-1 ${!filter ? 'border-[color:var(--accent)]' : 'border-[color:var(--line)] text-[color:var(--muted)]'}`}>
          All ({entries.length})
        </Link>
        {Object.keys(LABEL).map((s) => (
          <Link key={s} href={`/saved?section=${s}`} className={`rounded-full border px-3 py-1 ${filter === s ? 'border-[color:var(--accent)]' : 'border-[color:var(--line)] text-[color:var(--muted)]'}`}>
            {LABEL[s]} ({counts[s] || 0})
          </Link>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-[color:var(--muted)]">Nothing saved yet. Use the ☆ Save button on any question.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((r) => {
            const { section, item } = index[r.key]
            return (
              <details key={r.key} className="card group p-4">
                <summary className="flex cursor-pointer list-none flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <span className="flex min-w-0 items-start gap-2 font-semibold">
                    <span className="mt-1 text-xs transition group-open:rotate-180">▾</span>
                    <span>{titleOf(section, item)}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[color:var(--muted)]">
                    {LABEL[section]} · {TOPIC[item.topic] || item.topic}
                  </span>
                </summary>
                <div className="mt-4">
                  {r.note && (
                    <p className="mb-3 whitespace-pre-wrap rounded-lg border border-[color:var(--accent)]/40 p-3 text-sm">
                      <strong>My note:</strong> {r.note}
                    </p>
                  )}
                  <Body section={section} x={item} />
                  <div className="mt-3 flex items-center gap-4 text-xs">
                    <Link href={`/${section}/${item.topic}`} className="underline">Open section</Link>
                    <RemoveSaved id={r.key} />
                  </div>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </main>
  )
}