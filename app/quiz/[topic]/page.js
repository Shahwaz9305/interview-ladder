import data from '@/data/quiz.json'
import SectionTabs from '@/components/SectionTabs'
import FilterBar from '@/components/FilterBar'
import Pagination from '@/components/Pagination'
import Quiz from '@/components/Quiz'
import { topicMeta } from '@/lib/seo'
import { parseFilters, filterItems } from '@/lib/filter'
import { paginate } from '@/lib/paginate'

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'Quiz')
}

export default async function QuizPage({ params, searchParams }) {
  const { topic } = await params
  const sp = await searchParams
  const { level, origin } = parseFilters(sp)

  const list = filterItems(data.filter((x) => x.topic === topic), { level, origin })
  const { items, page, pages, total } = paginate(list, sp.page)
  const basePath = `/quiz/${topic}`

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      {/* keep your <SectionTabs ... /> here */}
      <FilterBar basePath={basePath} level={level} origin={origin} />
      <SectionTabs topic={topic} current="quiz" />
      <p className="mb-4 text-sm text-[color:var(--muted)]">{total} questions</p>

      <Quiz key={`${level}-${origin}-${page}`} questions={items} />

      <Pagination basePath={basePath} level={level} origin={origin} page={page} pages={pages} />
    </main>
  )
}