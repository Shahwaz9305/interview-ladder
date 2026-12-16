import theory from '@/data/theory.json'
import { topics } from '@/data/topics'

export const dynamic = 'force-dynamic'

const TZ = 'Asia/Kolkata'

function hash(str) {
  let h = 2166136261
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
  return h >>> 0
}

// small seeded random generator: same seed gives the same sequence
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick(pool, rand, n) {
  const a = [...pool]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  const out = []
  const seen = new Set()
  for (const q of a) {            // first pass: one card per topic
    if (out.length === n) break
    if (!seen.has(q.topic)) { seen.add(q.topic); out.push(q) }
  }
  for (const q of a) {            // second pass: fill up if there are fewer topics than n
    if (out.length === n) break
    if (!out.includes(q)) out.push(q)
  }
  return out
}

export async function GET() {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())
  const withAnswer = theory.filter((q) => q.question && q.answer)
  const short = withAnswer.filter((q) => q.answer.length <= 400)
  const pool = short.length >= 5 ? short : withAnswer

  const cards = pick(pool, rng(hash(day)), 5).map((q) => ({
    id: q.id,
    topic: q.topic,
    topicName: topics.find((t) => t.slug === q.topic)?.name || q.topic,
    origin: q.origin,
    question: q.question,
    answer: q.answer,
    md: q.format === 'markdown',
  }))

  return Response.json({ day, cards })
}