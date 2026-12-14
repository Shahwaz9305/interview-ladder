import Link from 'next/link'
import { auth, signIn } from '@/auth'
import StoryForm from '@/components/StoryForm'
import { createStory } from '../actions'

export const metadata = { title: 'New story' }

export default async function NewStory() {
  const session = await auth()
  if (!session?.user?.id) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <p className="mb-4 text-[color:var(--muted)]">Sign in to add a story.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/stories/new' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/stories" className="text-sm text-[color:var(--muted)] hover:underline">← All stories</Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold gradient-text">New story</h1>
      <StoryForm action={createStory} submitLabel="Save story" />
    </main>
  )
}