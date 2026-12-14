import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { toCard } from '@/lib/items'
import ReviewSession from '@/components/ReviewSession'

export const metadata = { title: 'Review' }

const TZ = 'Asia/Kolkata' // same as the dashboard; change if you live elsewhere
const PER_SESSION = 20

export default async function ReviewPage() {
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Review</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to get a daily review queue.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/review' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ })
  const db = await getDb()
  const rows = await db.collection('reviews').find({ userId: uid }).project({ key: 1, box: 1, dueDay: 1 }).toArray()

  const due = rows.filter((r) => r.dueDay <= today).sort((a, b) => (a.dueDay < b.dueDay ? -1 : 1))
  const cards = due.slice(0, PER_SESSION).map((r) => toCard(r.key)).filter(Boolean)
  const upcoming = rows.filter((r) => r.dueDay > today).map((r) => r.dueDay).sort()
  const mastered = rows.filter((r) => r.box === 5).length

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Review</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">Questions come back after 1, 3, 7, 14 and 30 days as you get them right.</p>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="card p-4"><div className="text-2xl font-bold">{due.length}</div><div className="text-xs text-[color:var(--muted)]">due now</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{rows.length}</div><div className="text-xs text-[color:var(--muted)]">in your queue</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{mastered}</div><div className="text-xs text-[color:var(--muted)]">at the top box</div></div>
      </div>

      {cards.length > 0 ? (
        <ReviewSession cards={cards} moreDue={Math.max(0, due.length - cards.length)} />
      ) : (
        <div className="card p-6 text-center">
          <p className="mb-2 font-medium">Nothing due today.</p>
          <p className="mb-4 text-sm text-[color:var(--muted)]">
            {upcoming.length
              ? `Next review: ${new Date(`${upcoming[0]}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`
              : 'Rate questions as Missed, Unsure or Got it, and they will show up here.'}
          </p>
          <Link href="/theory/javascript" className="underline">Study something new</Link>
        </div>
      )}
    </main>
  )
}