import data from '@/data/design.json'
import FilterBar from '@/components/FilterBar'
import Badges from '@/components/Badges'
import Pagination from '@/components/Pagination'
import { parseFilters, filterItems } from '@/lib/filter'
import { paginate } from '@/lib/paginate'

export const metadata = { title: 'System design' }

export default async function DesignPage({ searchParams }) {
  const sp = await searchParams
  const { level, origin } = parseFilters(sp)

  const list = filterItems(data, { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-3xl font-bold gradient-text">System design</h1>
      <FilterBar basePath="/design" level={level} origin={origin} />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} designs</p>

      <div className="space-y-4">
        {items.map((d) => (
         <details key={d.id} className="card group fade-up p-4">
  <summary className="flex cursor-pointer list-none flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
    <span className="flex min-w-0 items-start gap-2 text-lg font-semibold">
      <span className="mt-1.5 text-xs transition group-open:rotate-180">▾</span>
      <span>{d.title}</span>
    </span>
    <Badges item={d} />
  </summary>

  <div className="mt-4">
    <h3 className="text-sm font-semibold uppercase tracking-wide text-[color:var(--muted)]">Requirements</h3>
    <ul className="mt-1 list-disc pl-5 text-sm">{d.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>

    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-[color:var(--muted)]">Flow</h3>
    <ol className="mt-1 list-decimal pl-5 text-sm">{d.flow.map((r, i) => <li key={i}>{r}</li>)}</ol>

    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-[color:var(--muted)]">Data model</h3>
    <pre className="mt-1 overflow-x-auto rounded-lg bg-[color:var(--code)] p-4 text-sm"><code>{d.model}</code></pre>

    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-[color:var(--muted)]">Key decisions</h3>
    <ul className="mt-1 list-disc pl-5 text-sm">{d.decisions.map((r, i) => <li key={i}>{r}</li>)}</ul>
  </div>
</details>
        ))}
        {items.length === 0 && <p className="text-[color:var(--muted)]">Nothing matches these filters.</p>}
      </div>

      <Pagination basePath="/design" level={level} origin={origin} page={page} pages={pages} />
    </main>
  )
}