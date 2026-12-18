import data from '@/data/code.json'
import SectionTabs from '@/components/SectionTabs'
import FilterBar from '@/components/FilterBar'
import Badges from '@/components/Badges'
import Pagination from '@/components/Pagination'
import CopyButton from '@/components/CopyButton'
import { parseFilters, filterItems } from '@/lib/filter'
import { paginate } from '@/lib/paginate'
import SaveBar from '@/components/SaveBar'
import ReviewBar from '@/components/ReviewBar'

export default async function CodePage({ params, searchParams }) {
  const { topic } = await params
  const sp = await searchParams
  const { level, origin } = parseFilters(sp)

  const list = filterItems(data.filter((x) => x.topic === topic), { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)
  const basePath = `/code/${topic}`

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      {/* keep your <SectionTabs .../> and page heading here */}
      <FilterBar basePath={basePath} level={level} origin={origin} />
      <SectionTabs topic={topic} current="code" />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} examples</p>

      <div className="space-y-4">
        {items.map((c) => (
          <article
            key={c.id}
            id={`q-${c.id}`}
            data-qkey={`code:${c.id}`}
            data-qtitle={c.title}
            className="card fade-up p-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h3 className="min-w-0 text-lg font-semibold">{c.title}</h3>
              <Badges item={c} />
            </div>
            <p className="mt-2 text-sm text-[color:var(--muted)]">{c.use}</p>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm">
              <code>{c.code}</code>
            </pre>
            <CopyButton text={c.code} />
            <div className="mt-3 space-y-3"><ReviewBar id={`code:${c.id}`} /><SaveBar id={`code:${c.id}`} /></div>
          </article>
        ))}
        {items.length === 0 && <p className="text-[color:var(--muted)]">Nothing matches these filters.</p>}
      </div>

      <Pagination basePath={basePath} level={level} origin={origin} page={page} pages={pages} />
    </main>
  )
}