import { auth, signIn, signOut } from '@/auth'
import { getDb } from '@/lib/db'

export default async function Me() {
  const session = await auth()

  if (!session?.user) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/me' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }

  const db = await getDb()
  await db.collection('users').updateOne(
    { _id: session.user.id },
    { $set: { name: session.user.name, lastSeen: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true }
  )

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <p>Signed in as <strong>{session.user.name}</strong> (id {session.user.id})</p>
      <form action={async () => { 'use server'; await signOut({ redirectTo: '/' }) }}>
        <button className="card mt-4 px-4 py-2">Sign out</button>
      </form>
    </main>
  )
}