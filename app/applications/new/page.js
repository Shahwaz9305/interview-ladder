import Link from 'next/link'
import { auth, signIn } from '@/auth'
import ApplicationForm from '@/components/ApplicationForm'
import { createApplication } from '../actions'

export const metadata = { title: 'New application' }

export default async function NewApplication() {
  const session = await auth()
  if (!session?.user?.id) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <p className="mb-4 text-[color:var(--muted)]">Sign in to add an application.</p>
        <form action={async () => { 'use server'; await signIn('github', { redirectTo: '/applications/new' }) }}>
          <button className="card px-4 py-2">Sign in with GitHub</button>
        </form>
      </main>
    )
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/applications" className="text-sm text-[color:var(--muted)] hover:underline">← All applications</Link>
      <h1 className="mb-6 mt-2 text-3xl font-bold gradient-text">New application</h1>
      <ApplicationForm action={createApplication} submitLabel="Add application" />
    </main>
  )
}