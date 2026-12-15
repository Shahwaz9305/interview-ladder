import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import StoryForm from '@/components/StoryForm'
import ConfirmSubmit from '@/components/ConfirmSubmit'
import { updateStory, deleteStory } from '../actions'

export const metadata = { title: 'Story' }

export default async function StoryPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const session = await auth()
  const uid = session?.user?.id
  if (!uid || !ObjectId.isValid(id)) notFound()

  const db = await getDb()
  const story = await db.collection('stories').findOne({ _id: new ObjectId(id), userId: uid })
  if (!story) notFound()

  const spoken = [story.situation, story.task, story.action, story.result].filter(Boolean).join(' ')
  const words = spoken.split(/\s+/).filter(Boolean).length
  const secs = Math.round((words / 130) * 60) // about 130 spoken words a minute
  const long = secs > 150

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/stories" className="text-sm text-[color:var(--muted)] hover:underline">← All stories</Link>
      <h1 className="mb-4 mt-2 text-3xl font-bold gradient-text">{story.title}</h1>

      {sp.saved === '1' && <p className="card mb-4 p-3 text-sm">Saved.</p>}

      <section className="card mb-6 p-5">
        <h2 className="mb-1 font-semibold">As one spoken answer</h2>
        <p className="mb-3 text-xs text-[color:var(--muted)]">
          {words} words, about {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')} out loud.
          {long ? ' That is long. Aim for 90 to 120 seconds, and trim the Situation.' : ' Aim for 90 to 120 seconds.'}
        </p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{spoken}</p>
        {story.learned && (
          <p className="mt-3 text-sm text-[color:var(--muted)]"><strong>Learned:</strong> {story.learned}</p>
        )}
      </section>

      <h2 className="mb-3 font-semibold">Edit</h2>
      <StoryForm action={updateStory} story={story} id={id} submitLabel="Save changes" />

      <form action={deleteStory} className="mt-8">
        <input type="hidden" name="id" value={id} />
        <ConfirmSubmit message="Delete this story?" className="text-sm text-rose-400 hover:underline">Delete this story</ConfirmSubmit>
      </form>
    </main>
  )
}