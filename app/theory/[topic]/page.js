import ReactMarkdown from 'react-markdown'
import data from '@/data/theory.json'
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

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'Theory questions')
}

export default async function TheoryPage({ params, searchParams }) {
  const { topic } = await params
  const sp = await searchParams
  const { level, origin } = parseFilters(sp)

  const list = filterItems(data.filter((x) => x.topic === topic), { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)
  const basePath = `/theory/${topic}`

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      {/* keep your <SectionTabs ... /> here */}
      <FilterBar basePath={basePath} level={level} origin={origin} />
      <SectionTabs topic={topic} current="theory" />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} questions</p>

      <div className="space-y-3">
        {items.map((t) => (
            <details
              key={t.id}
              id={`q-${t.id}`}
              data-qkey={`theory:${t.id}`}
              data-qtitle={t.question}
              className="card group fade-up p-4"
            >
            <summary className="flex cursor-pointer list-none flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <span className="flex min-w-0 items-start gap-2 font-semibold">
                <span className="mt-1 text-xs transition group-open:rotate-180">▾</span>
                <span>{t.question}</span>
              </span>
              <Badges item={t} />
            </summary>

            <div className="mt-4">
              {t.format === 'markdown' ? (
                <div className="md"><ReactMarkdown>{t.answer}</ReactMarkdown></div>
              ) : (
                <p className="text-sm">{t.answer}</p>
              )}

              {t.example && (
                <p className="mt-3 text-sm text-[color:var(--muted)]">
                  <strong>Real-life example:</strong> {t.example}
                </p>
              )}

              {t.code && (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm">
                  <code>{t.code}</code>
                </pre>
              )}

              {t.origin === 'github' && (
                <p className="mt-3 text-xs text-[color:var(--muted)]">
                  Source:{' '}
                  {t.sourceUrl ? (
                    <a className="underline" href={t.sourceUrl} target="_blank" rel="noreferrer">{t.source}</a>
                  ) : (
                    t.source
                  )}
                  {t.license ? ` (${t.license})` : ''}
                </p>
              )}

              <div className="mt-3 space-y-3">
                <DoneButton id={`theory:${t.id}`} />
                <ReviewBar id={`theory:${t.id}`} />
                <SaveBar id={`theory:${t.id}`} />
              </div>
            </div>
          </details>
        ))}
        {items.length === 0 && <p className="text-[color:var(--muted)]">Nothing matches these filters.</p>}
      </div>

      <Pagination basePath={basePath} level={level} origin={origin} page={page} pages={pages} />
    </main>
  )
}