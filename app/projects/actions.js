'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'

const LEVELS = ['Beginner', 'Mid', 'Senior']
const MAX_PROJECTS = 20
const MAX_QUESTIONS = 200

async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) redirect('/projects')
  return session.user.id
}

const text = (fd, key, max) => String(fd.get(key) || '').trim().slice(0, max)

async function ownProject(db, id, uid) {
  if (!ObjectId.isValid(id)) return null
  return db.collection('projects').findOne({ _id: new ObjectId(id), userId: uid })
}

export async function createProject(fd) {
  const uid = await requireUser()
  const name = text(fd, 'name', 80)
  if (!name) return
  const db = await getDb()
  if ((await db.collection('projects').countDocuments({ userId: uid })) >= MAX_PROJECTS) return

  const techStack = text(fd, 'techStack', 400)
    .split(',')
    .map((s) => s.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, 15)

  const res = await db.collection('projects').insertOne({
    userId: uid,
    name,
    description: text(fd, 'description', 1000),
    role: text(fd, 'role', 80),
    techStack,
    createdAt: new Date(),
  })
  redirect(`/projects/${res.insertedId}`)
}

export async function deleteProject(fd) {
  const uid = await requireUser()
  const db = await getDb()
  const project = await ownProject(db, String(fd.get('id') || ''), uid)
  if (!project) return
  await db.collection('projectQuestions').deleteMany({ projectId: String(project._id), userId: uid })
  await db.collection('projects').deleteOne({ _id: project._id, userId: uid })
  redirect('/projects')
}

export async function addQuestion(fd) {
  const uid = await requireUser()
  const db = await getDb()
  const projectId = String(fd.get('projectId') || '')
  const project = await ownProject(db, projectId, uid)
  if (!project) return

  const question = text(fd, 'question', 500)
  const answer = text(fd, 'answer', 5000)
  if (!question || !answer) return
  const level = LEVELS.includes(fd.get('level')) ? fd.get('level') : ''

  const col = db.collection('projectQuestions')
  if ((await col.countDocuments({ projectId, userId: uid })) >= MAX_QUESTIONS) return
  await col.insertOne({
    projectId, userId: uid, question, answer, level, origin: 'manual', createdAt: new Date(),
  })
  revalidatePath(`/projects/${projectId}`)
}

export async function deleteQuestion(fd) {
  const uid = await requireUser()
  const id = String(fd.get('id') || '')
  const projectId = String(fd.get('projectId') || '')
  if (!ObjectId.isValid(id)) return
  const db = await getDb()
  await db.collection('projectQuestions').deleteOne({ _id: new ObjectId(id), userId: uid })
  revalidatePath(`/projects/${projectId}`)
}