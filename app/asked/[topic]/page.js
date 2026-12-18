import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import asked from '@/data/asked.json'
import { topics } from '@/data/topics'
import { topicMeta } from '@/lib/seo'

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'most asked questions')
}

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }))
}

const LEVELS = ['Beginner', 'Mid', 'Senior']
const chip = 'rounded-full border border-[color:var(--line)] px-2 py-0.5 text-xs text-[color:var(--muted)]'

export default async function AskedPage({ params }) {
  const { topic } = await params
  const info = topics.find((t) => t.slug === topic)
  if (!info) notFound()

  const items = asked.items.filter((q) => q.topic === topic)
  const groups = LEVELS.map((level) => [level, items.filter((q) => q.level === level)]).filter(
    ([, list]) => list.length,
  )

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href={`/revise/${topic}`} className="text-sm text-[color:var(--muted)] hover:underline">
        ← Quick revise
      </Link>
      <h1 className="mb-2 mt-2 text-3xl font-bold gradient-text">{info.name}: most asked questions</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">
        These questions appear on several public interview-question lists, which are linked under each
        answer. The answers are written in our own words by an AI assistant, with links to official
        documentation. Check them against the docs before you rely on them. Researched {asked.researchedOn}.
      </p>

      {items.length === 0 && <p className="text-[color:var(--muted)]">No questions for this topic yet.</p>}

      {groups.map(([level, list]) => (
        <section key={level} className="mb-8">
          <h2 className="mb-3 text-xl font-semibold">{level}</h2>
          {list.map((q) => (
            <details key={q.id} id={`q-${q.id}`} data-qkey={`asked:${q.id}`} data-qtitle={q.question}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                {q.tag && <span className={chip}>{q.tag}</span>}
                <span className="font-medium">{q.question}</span>
                <span className={`${chip} ml-auto`}>
                  on {q.seenIn.length} of {q.checked} lists
                </span>
              </summary>

              <div className="md mt-3 text-sm">
                <ReactMarkdown>{q.answer}</ReactMarkdown>
              </div>

              <div className="mt-3 space-y-1 border-t border-[color:var(--line)] pt-3 text-xs text-[color:var(--muted)]">
                <p>
                  Seen on:{' '}
                  {q.seenIn.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ', '}
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                        {s.site}
                      </a>
                    </span>
                  ))}
                </p>
                {q.links.length > 0 && (
                  <p>
                    {q.links.map((l, i) => (
                      <span key={l.url}>
                        {i > 0 && ' · '}
                        {l.label}:{' '}
                        <a href={l.url} target="_blank" rel="noopener noreferrer" className="underline">
                          {l.title}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </details>
          ))}
        </section>
      ))}
    </main>
  )
}