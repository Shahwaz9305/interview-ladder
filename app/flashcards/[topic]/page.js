import Link from 'next/link'
import revise from '@/data/revise.json'
import { topicMeta } from '@/lib/seo'
import FlashDeck from '@/components/FlashDeck'
import theory from '@/data/theory.json'

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'Flashcards')
}

// Turns one revise point (a string, or an object) into { front, back, hint }.
function toCard(p) {
  if (p && typeof p === 'object') {
    const front = p.front || p.question || p.term
    const back = p.back || p.answer || p.definition
    if (front && back) return { front: String(front), back: String(back), hint: 'Question' }
  }
  const text = String(typeof p === 'string' ? p : p?.text || p?.point || p?.title || '').trim()
  if (!text) return null

  // "Term: explanation" or "Term - explanation"
  const m = text.match(/^(.{3,80}?)\s*(?::|—|–| - )\s+([\s\S]+)$/)
  if (m) return { front: m[1].trim(), back: m[2].trim(), hint: 'What is this?' }

  // otherwise: show the first half, reveal the whole sentence
  const words = text.split(/\s+/)
  if (words.length >= 6) {
    return { front: `${words.slice(0, Math.ceil(words.length / 2)).join(' ')} …`, back: text, hint: 'Finish the point' }
  }
  return { front: 'Recall this point', back: text, hint: 'Recall' }
}

export default async function FlashcardsPage({ params }) {
  const { topic } = await params

  console.log("await params" ,await params)
  console.log("topic" ,topic)
  const fromRevise = (revise[topic] || []).map(toCard).filter(Boolean)
  console.log("fromRevise",fromRevise)
// theory questions with a short answer make good cards; long answers stay on the theory page
const fromTheory = theory
  .filter((q) => q.topic === topic && q.answer  && q.answer.length <= 500)
  .map((q) => ({ front: q.question, back: q.answer, hint: 'Question', md: q.format === 'markdown' }))

const cards = [...fromRevise, ...fromTheory].slice(0, 60)
console.log("cards",cards)
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href={`/revise/${topic}`} className="text-sm text-[color:var(--muted)] hover:underline">← Quick revise</Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold gradient-text">Flashcards</h1>

      {cards.length === 0 ? (
        <p className="text-[color:var(--muted)]">No revise points for this topic yet.</p>
      ) : (
        <FlashDeck cards={cards} />
      )}
    </main>
  )
}