'use server'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import { THEME_KEYS } from '@/lib/behavioral'

const MAX_STORIES = 50

async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) redirect('/stories')
  return session.user.id
}

const text = (fd, key, max) => String(fd.get(key) || '').trim().slice(0, max)

function readStory(fd) {
  const themes = fd.getAll('themes').map(String).filter((t) => THEME_KEYS.includes(t))
  return {
    title: text(fd, 'title', 100),
    themes: [...new Set(themes)],
    situation: text(fd, 'situation', 2000),
    task: text(fd, 'task', 2000),
    action: text(fd, 'action', 2000),
    result: text(fd, 'result', 2000),
    learned: text(fd, 'learned', 1000),
  }
}

export async function createStory(fd) {
  const uid = await requireUser()
  const story = readStory(fd)
  if (!story.title || !story.action || !story.result) return

  const db = await getDb()
  const col = db.collection('stories')
  if ((await col.countDocuments({ userId: uid })) >= MAX_STORIES) return

  const now = new Date()
  const res = await col.insertOne({ userId: uid, ...story, createdAt: now, updatedAt: now })
  redirect(`/stories/${res.insertedId}`)
}

export async function updateStory(fd) {
  const uid = await requireUser()
  const id = String(fd.get('id') || '')
  if (!ObjectId.isValid(id)) return
  const story = readStory(fd)
  if (!story.title || !story.action || !story.result) return

  const db = await getDb()
  await db.collection('stories').updateOne(
    { _id: new ObjectId(id), userId: uid },
    { $set: { ...story, updatedAt: new Date() } }
  )
  redirect(`/stories/${id}?saved=1`)
}

export async function deleteStory(fd) {
  const uid = await requireUser()
  const id = String(fd.get('id') || '')
  if (!ObjectId.isValid(id)) return
  const db = await getDb()
  await db.collection('stories').deleteOne({ _id: new ObjectId(id), userId: uid })
  redirect('/stories')
}