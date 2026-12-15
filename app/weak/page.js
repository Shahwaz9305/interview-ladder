import Link from 'next/link'
import { auth, signIn } from '@/auth'
import { getDb } from '@/lib/db'
import { getWeakKeys } from '@/lib/weak'
import { toCard } from '@/lib/items'
import MockSession from '@/components/MockSession'

export const metadata = { title: 'Weak areas' }

const SIZE = 10

function shuffle(a) {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default async function WeakPage({ searchParams }) {
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id

  if (!uid) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Weak areas</h1>
        <p className="mb-4 text-[color:var(--muted)]">Sign in to practise the questions you missed.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/weak' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const minutes = [0, 1, 2, 3, 5].includes(parseInt(sp.minutes, 10)) ? parseInt(sp.minutes, 10) : 2

  const db = await getDb()
  const keys = await getWeakKeys(db, uid)
  const cards = shuffle(keys.slice(0, SIZE)).map(toCard).filter(Boolean)

  if (cards.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <h1 className="mb-3 text-3xl font-bold gradient-text">Weak areas</h1>
        <div className="card p-6 text-center">
          <p className="mb-2 font-medium">Nothing weak right now.</p>
          <p className="mb-4 text-sm text-[color:var(--muted)]">
            Questions you miss in quizzes, mocks or reviews will show up here.
          </p>
          <Link href="/mock" className="underline">Try a mock interview</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="mb-4 text-sm text-[color:var(--muted)]">
        Weak-areas practice · {keys.length} {keys.length === 1 ? 'question' : 'questions'} to work on, showing {cards.length}
      </p>
      <MockSession cards={cards} minutes={minutes} topic="weak" level="any" retryHref="/weak" />
    </main>
  )
}