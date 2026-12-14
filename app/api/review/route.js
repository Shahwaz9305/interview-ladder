import { auth } from '@/auth'
import { getDb } from '@/lib/db'

const KEY_RE = /^(theory|code|output|quiz):[\w.-]{1,120}$/
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const INTERVALS = [0, 1, 3, 7, 14, 30] // days, indexed by box 1..5
const RATINGS = ['missed', 'unsure', 'got']

function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

async function userId() {
  const session = await auth()
  return session?.user?.id || null
}

export async function GET() {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const db = await getDb()
  const rows = await db.collection('reviews').find({ userId: uid }).project({ key: 1, box: 1, dueDay: 1 }).toArray()
  return Response.json({
    items: Object.fromEntries(rows.map((r) => [r.key, { box: r.box, dueDay: r.dueDay }])),
  })
}

export async function POST(req) {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (
    !body || body.action !== 'rate' ||
    !KEY_RE.test(body.key || '') || !RATINGS.includes(body.rating) || !DAY_RE.test(body.day || '')
  ) {
    return Response.json({ error: 'bad request' }, { status: 400 })
  }

  const db = await getDb()
  const col = db.collection('reviews')
  const _id = `${uid}:${body.key}`
  const prev = await col.findOne({ _id })

  // a correct quiz answer never adds a new question to the queue
  if (body.auto && body.rating === 'got' && !prev) return Response.json({ ok: true })

  let box = prev?.box || 0
  if (body.rating === 'missed') box = 1
  else if (body.rating === 'unsure') box = Math.max(1, box - 1)
  else box = Math.min(5, box + 1)

  const dueDay = addDays(body.day, INTERVALS[box])
  await col.updateOne(
    { _id },
    {
      $set: { box, dueDay, lastDay: body.day, lastRating: body.rating, updatedAt: new Date() },
      $inc: { reps: 1, lapses: body.rating === 'missed' ? 1 : 0 },
      $setOnInsert: { userId: uid, key: body.key, section: body.key.split(':')[0] },
    },
    { upsert: true }
  )
  return Response.json({ ok: true, box, dueDay })
}