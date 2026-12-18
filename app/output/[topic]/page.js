import data from '@/data/output.json'
import SectionTabs from '@/components/SectionTabs'
import FilterBar from '@/components/FilterBar'
import Badges from '@/components/Badges'
import Pagination from '@/components/Pagination'
import DoneButton from '@/components/DoneButton'
import { topicMeta } from '@/lib/seo'
import { parseFilters, filterItems } from '@/lib/filter'
import { paginate } from '@/lib/paginate'
import SaveBar from '@/components/SaveBar'
import ReviewBar from '@/components/ReviewBar'
import Link from 'next/link'

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'Output questions')
}

export default async function OutputPage({ params, searchParams }) {
  const { topic } = await params
  const sp = await searchParams
  const { level, origin } = parseFilters(sp)

  const list = filterItems(data.filter((x) => x.topic === topic), { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)
  const basePath = `/output/${topic}`

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      {/* keep your <SectionTabs ... /> here */}
      <FilterBar basePath={basePath} level={level} origin={origin} />
      <SectionTabs topic={topic} current="output" />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} questions</p>

      <div className="space-y-4">
        {items.map((o) => (
          <article
            key={o.id}
            id={`q-${o.id}`}
            data-qkey={`output:${o.id}`}
            data-qtitle={String(o.code).split('\n')[0].slice(0, 80)}
            className="card fade-up p-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h3 className="min-w-0 text-lg font-semibold">What is the output?</h3>
              <Badges item={o} />
            </div>

            <pre className="mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm">
              <code>{o.code}</code>
            </pre>

            <p className="mt-2 text-xs text-[color:var(--muted)]">
              {o.verified
                ? '✓ Output checked by running the code'
                : 'Not run — check before relying on it'}
            </p>

            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-[color:var(--accent)]">Show answer</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm">
                <code>{o.answer}</code>
              </pre>
              <p className="mt-2 text-sm text-[color:var(--muted)]">{o.why}</p>
              {topic === 'javascript' && o.code && encodeURIComponent(o.code).length < 6000 && (
                <Link
                  href={`/playground?code=${encodeURIComponent(o.code)}`}
                  prefetch={false}
                  className="mt-3 inline-block text-sm text-[color:var(--accent)] hover:underline"
                >
                  Try it in the playground →
                </Link>
              )}
            </details>

            <div className="mt-3 space-y-3">
              <DoneButton id={`output:${o.id}`} />
              <SaveBar id={`output:${o.id}`} />
              <ReviewBar  id={`output:${o.id}`} />
            </div>
          </article>
        ))}
        {items.length === 0 && (
          <p className="text-[color:var(--muted)]">Nothing matches these filters.</p>
        )}
      </div>

      <Pagination basePath={basePath} level={level} origin={origin} page={page} pages={pages} />
    </main>
  )
}