import { auth } from '@/auth'
import { getDb } from '@/lib/db'

const KEY_RE = /^(theory|code|output|quiz):[\w.-]{1,120}$/
const POINTS = { got: 1, unsure: 0.5, missed: 0 }
const MAX_SESSIONS = 500

export async function POST(req) {
  const session = await auth()
  const uid = session?.user?.id
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const results = (Array.isArray(body?.results) ? body.results : [])
    .slice(0, 20)
    .filter((r) => KEY_RE.test(r?.key || '') && r.rating in POINTS)
    .map((r) => ({
      key: r.key,
      rating: r.rating,
      secs: Math.max(0, Math.min(3600, Math.round(Number(r.secs) || 0))),
    }))
  if (results.length === 0) return Response.json({ error: 'bad request' }, { status: 400 })

  const db = await getDb()
  const col = db.collection('mockSessions')
  if ((await col.countDocuments({ userId: uid })) >= MAX_SESSIONS) {
    return Response.json({ error: 'limit' }, { status: 409 })
  }

  const score = Math.round((results.reduce((a, r) => a + POINTS[r.rating], 0) / results.length) * 100)
  await col.insertOne({
    userId: uid,
    topic: String(body.topic || '').slice(0, 30),
    level: String(body.level || '').slice(0, 20),
    count: results.length,
    score,
    results,
    at: new Date(),
  })
  return Response.json({ ok: true, score })
}