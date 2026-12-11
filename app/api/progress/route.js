import { auth } from '@/auth'
import { getDb } from '@/lib/db'

const KEY_RE = /^(theory|code|output|quiz):[\w.-]{1,80}$/
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

async function userId() {
  const session = await auth()
  return session?.user?.id || null
}

export async function GET() {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const db = await getDb()
  const rows = await db.collection('progress').find({ userId: uid }).project({ key: 1 }).toArray()
  return Response.json({ keys: rows.map((r) => r.key) })
}

export async function POST(req) {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body || typeof body.action !== 'string') {
    return Response.json({ error: 'bad request' }, { status: 400 })
  }
  const day = DAY_RE.test(body.day || '') ? body.day : null
  const db = await getDb()
  const progress = db.collection('progress')
  const now = new Date()

  const doc = (key, d) => ({
    userId: uid, key, section: key.split(':')[0], day: d, at: now,
  })

  if (body.action === 'mark' || body.action === 'unmark' || body.action === 'attempt') {
    if (!KEY_RE.test(body.key || '')) return Response.json({ error: 'bad key' }, { status: 400 })
  }

  if (body.action === 'mark') {
    await progress.updateOne({ _id: `${uid}:${body.key}` }, { $setOnInsert: doc(body.key, day) }, { upsert: true })
  } else if (body.action === 'unmark') {
    await progress.deleteOne({ _id: `${uid}:${body.key}` })
  } else if (body.action === 'attempt') {
    if (!body.key.startsWith('quiz:') || typeof body.correct !== 'boolean') {
      return Response.json({ error: 'bad attempt' }, { status: 400 })
    }
    await db.collection('attempts').insertOne({
      userId: uid, key: body.key, correct: body.correct, day, at: now,
    })
  } else if (body.action === 'import') {
    const keys = Array.isArray(body.keys) ? body.keys.filter((k) => KEY_RE.test(k)).slice(0, 3000) : []
    if (keys.length) {
      await progress.bulkWrite(
        keys.map((k) => ({
          updateOne: { filter: { _id: `${uid}:${k}` }, update: { $setOnInsert: doc(k, null) }, upsert: true },
        }))
      )
    }
  } else {
    return Response.json({ error: 'unknown action' }, { status: 400 })
  }
  return Response.json({ ok: true })
}