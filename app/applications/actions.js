'use server'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import { STATUS_KEYS, safeUrl } from '@/lib/applications'

const MAX_APPS = 200
const MAX_ROUNDS = 15
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) redirect('/applications')
  return session.user.id
}

const text = (fd, key, max) => String(fd.get(key) || '').trim().slice(0, max)
const day = (fd, key) => {
  const v = String(fd.get(key) || '')
  return DAY_RE.test(v) && !Number.isNaN(Date.parse(v)) ? v : ''
}

function readApp(fd) {
  const status = String(fd.get('status') || '')
  return {
    company: text(fd, 'company', 80),
    role: text(fd, 'role', 100),
    status: STATUS_KEYS.includes(status) ? status : 'applied',
    appliedDate: day(fd, 'appliedDate'),
    nextDate: day(fd, 'nextDate'),
    nextLabel: text(fd, 'nextLabel', 80),
    jobUrl: safeUrl(fd.get('jobUrl')),
    notes: text(fd, 'notes', 3000),
  }
}

function oid(fd, key = 'id') {
  const id = String(fd.get(key) || '')
  return ObjectId.isValid(id) ? new ObjectId(id) : null
}

export async function createApplication(fd) {
  const uid = await requireUser()
  const app = readApp(fd)
  if (!app.company) return

  const db = await getDb()
  const col = db.collection('applications')
  if ((await col.countDocuments({ userId: uid })) >= MAX_APPS) return

  const now = new Date()
  const res = await col.insertOne({ userId: uid, ...app, rounds: [], createdAt: now, updatedAt: now })
  redirect(`/applications/${res.insertedId}`)
}

export async function updateApplication(fd) {
  const uid = await requireUser()
  const _id = oid(fd)
  const app = readApp(fd)
  if (!_id || !app.company) return
  const db = await getDb()
  await db.collection('applications').updateOne({ _id, userId: uid }, { $set: { ...app, updatedAt: new Date() } })
  redirect(`/applications/${_id}?saved=1`)
}

export async function setStatus(fd) {
  const uid = await requireUser()
  const _id = oid(fd)
  const status = String(fd.get('status') || '')
  if (!_id || !STATUS_KEYS.includes(status)) return
  const db = await getDb()
  await db.collection('applications').updateOne({ _id, userId: uid }, { $set: { status, updatedAt: new Date() } })
  redirect(`/applications/${_id}`)
}

export async function addRound(fd) {
  const uid = await requireUser()
  const _id = oid(fd)
  const name = text(fd, 'name', 80)
  if (!_id || !name) return
  const round = {
    id: new ObjectId().toString(),
    name,
    date: day(fd, 'date'),
    notes: text(fd, 'notes', 2000),
  }
  const db = await getDb()
  await db.collection('applications').updateOne(
    { _id, userId: uid, [`rounds.${MAX_ROUNDS - 1}`]: { $exists: false } },
    { $push: { rounds: round }, $set: { updatedAt: new Date() } }
  )
  redirect(`/applications/${_id}`)
}

export async function deleteRound(fd) {
  const uid = await requireUser()
  const _id = oid(fd)
  const roundId = String(fd.get('roundId') || '')
  if (!_id || !roundId) return
  const db = await getDb()
  await db.collection('applications').updateOne({ _id, userId: uid }, { $pull: { rounds: { id: roundId } } })
  redirect(`/applications/${_id}`)
}

export async function deleteApplication(fd) {
  const uid = await requireUser()
  const _id = oid(fd)
  if (!_id) return
  const db = await getDb()
  await db.collection('applications').deleteOne({ _id, userId: uid })
  redirect('/applications')
}