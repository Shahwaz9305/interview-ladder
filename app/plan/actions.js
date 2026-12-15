'use server'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'
import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'

const TOPICS = new Set([...theory, ...code, ...output].map((x) => x.topic))
const TZ = 'Asia/Kolkata' // same as the dashboard

async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) redirect('/plan')
  return session.user.id
}

export async function savePlan(fd) {
  const uid = await requireUser()
  const date = String(fd.get('date') || '')
  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ })

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) redirect('/plan?notice=baddate')
  if (date < today) redirect('/plan?notice=past')

  const topics = [...new Set(fd.getAll('topics').map(String).filter((t) => TOPICS.has(t)))]
  if (topics.length === 0) redirect('/plan?notice=notopics')

  const company = String(fd.get('company') || '').trim().slice(0, 60)
  const db = await getDb()
  await db.collection('plans').updateOne(
    { _id: uid },
    {
      $set: { userId: uid, interviewDate: date, company, topics, updatedAt: new Date() },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  )
  redirect('/plan')
}

export async function deletePlan() {
  const uid = await requireUser()
  const db = await getDb()
  await db.collection('plans').deleteOne({ _id: uid })
  redirect('/plan')
}