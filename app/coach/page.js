import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { topics } from '@/data/topics'
import { findQuestion, pickQuestion, usageLeft } from '@/lib/coach'
import CoachForm from '@/components/CoachForm'

export const metadata = { title: 'Answer coach', robots: { index: false } }

export default async function CoachPage({ searchParams }) {
  const session = await auth()
  if (!session?.user?.id) redirect('/api/auth/signin')

  const { topic, q } = await searchParams
  const validTopic = topics.some((t) => t.slug === topic) ? topic : undefined
  const question = (q && findQuestion(q)) || pickQuestion(validTopic)
  const left = await usageLeft(session.user.id)
  const nextHref = validTopic ? `/coach?topic=${validTopic}` : '/coach'
  const chip = 'rounded-full border px-3 py-1 text-sm'

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Answer coach</h1>
      <p className="mb-4 text-sm text-[color:var(--muted)]">
        Answer a question in your own words and get a score and feedback.
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/coach" prefetch={false} className={`${chip} ${!validTopic ? 'border-[color:var(--accent)]' : 'border-[color:var(--line)]'}`}>
          All
        </Link>
        {topics.map((t) => (
          <Link
            key={t.slug}
            href={`/coach?topic=${t.slug}`}
            prefetch={false}
            className={`${chip} ${validTopic === t.slug ? 'border-[color:var(--accent)]' : 'border-[color:var(--line)]'}`}
          >
            {t.name}
          </Link>
        ))}
      </div>

      {!question ? (
        <p className="text-[color:var(--muted)]">No questions for this topic yet.</p>
      ) : (
        <>
          <div className="card mb-4 p-4">
            <p className="mb-1 text-xs uppercase tracking-widest text-[color:var(--muted)]">Question</p>
            <h2 className="text-lg font-semibold">{question.question}</h2>
          </div>
          <CoachForm key={question.id} qid={question.id} left={left} />
          <p className="mt-6 text-sm">
            <Link href={nextHref} prefetch={false} className="underline">Try another question →</Link>
          </p>
        </>
      )}
    </main>
  )
}