import Link from 'next/link'
import { levels } from '@/data/topics'
import theory from '@/data/theory.json'
import output from '@/data/output.json'
import { toCard } from '@/lib/items'
import MockSession from '@/components/MockSession'

export const metadata = { title: 'Mock interview' }

function shuffle(a) {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default async function MockRun({ searchParams }) {
  const sp = await searchParams
  const available = new Set([...theory, ...output].map((x) => x.topic))

  const topic = available.has(sp.topic) ? sp.topic : [...available][0]
  const level = levels.includes(sp.level) ? sp.level : 'any'
  const count = Math.min(20, Math.max(3, parseInt(sp.count, 10) || 10))
  const minutes = [0, 1, 2, 3, 5].includes(parseInt(sp.minutes, 10)) ? parseInt(sp.minutes, 10) : 2

  const pool = []
  for (const x of theory) if (x.topic === topic && (level === 'any' || x.level === level)) pool.push(`theory:${x.id}`)
  for (const x of output) if (x.topic === topic && (level === 'any' || x.level === level)) pool.push(`output:${x.id}`)

  const cards = shuffle(pool).slice(0, count).map(toCard).filter(Boolean)

  if (cards.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <p className="mb-4">No questions match that topic and level yet.</p>
        <Link href="/mock" className="underline">Back to setup</Link>
      </main>
    )
  }

  const retryHref = `/mock/run?${new URLSearchParams({ topic, level, count: String(count), minutes: String(minutes) })}`

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <MockSession cards={cards} minutes={minutes} topic={topic} level={level} retryHref={retryHref} />
    </main>
  )
}