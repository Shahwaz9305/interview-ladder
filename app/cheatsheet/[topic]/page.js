import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import revise from '@/data/revise.json'
import theory from '@/data/theory.json'
import { topics } from '@/data/topics'
import { topicMeta } from '@/lib/seo'
import OriginBadge from '@/components/OriginBadge'
import PrintButton from '@/components/PrintButton'

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'cheat sheet')
}

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }))
}

const MAX = 400 // longer answers stay on the theory page
const LEVELS = [
  ['beginner', 'Beginner'],
  ['mid', 'Mid'],
  ['senior', 'Senior'],
]

export default async function CheatSheetPage({ params }) {
  const { topic } = await params
  const info = topics.find((t) => t.slug === topic)
  if (!info) notFound()

  const points = revise[topic] || []
  const items = theory.filter((q) => q.topic === topic && q.answer && q.answer.length <= MAX)
  const lvl = (q) => String(q.level || '').toLowerCase()

  const groups = LEVELS.map(([key, label]) => [label, items.filter((q) => lvl(q) === key)]).filter(
    ([, list]) => list.length,
  )
  const rest = items.filter((q) => !LEVELS.some(([key]) => key === lvl(q)))
  if (rest.length) groups.push([groups.length ? 'More' : 'Questions', rest])

  return (
    <main className="cheatsheet mx-auto max-w-3xl px-4 py-8">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/revise/${topic}`} className="text-sm text-[color:var(--muted)] hover:underline">
          ← Quick revise
        </Link>
        <PrintButton />
      </div>

      <h1 className="mb-1 text-3xl font-bold">{info.name} cheat sheet</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">
        {items.length} short answers. Use Print, then choose Save as PDF.
      </p>

      {points.length > 0 && (
        <section className="mb-6 break-inside-avoid">
          <h2 className="mb-2 text-xl font-semibold">In one minute</h2>
          <ul className="list-disc space-y-1 pl-5">
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      )}

      {groups.length === 0 && points.length === 0 && (
        <p className="text-[color:var(--muted)]">No short answers for this topic yet.</p>
      )}

      {groups.map(([label, list]) => (
        <section key={label} className="mb-6">
          <h2 className="mb-3 border-b border-[color:var(--line)] pb-1 text-xl font-semibold">{label}</h2>
          {list.map((q) => (
            <div key={q.id} className="mb-3 break-inside-avoid">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                <OriginBadge origin={q.origin} />
                {q.question}
              </p>
              {q.format === 'markdown' ? (
                <div className="md text-sm">
                  <ReactMarkdown>{q.answer}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm">{q.answer}</p>
              )}
            </div>
          ))}
        </section>
      ))}

      <p className="mt-8 text-xs text-[color:var(--muted)]">
        Each answer is labelled with where it came from. Licence notices for imported content are in the
        project&apos;s THIRD_PARTY_NOTICES.md.
      </p>
    </main>
  )
}