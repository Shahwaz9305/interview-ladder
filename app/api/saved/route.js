import { auth } from '@/auth'
import { getDb } from '@/lib/db'

const KEY_RE = /^(theory|code|output|quiz):[\w.-]{1,120}$/
const MAX_SAVED = 1000

async function userId() {
  const session = await auth()
  return session?.user?.id || null
}

export async function GET() {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const db = await getDb()
  const rows = await db.collection('saved').find({ userId: uid }).project({ key: 1, note: 1 }).toArray()
  return Response.json({ items: Object.fromEntries(rows.map((r) => [r.key, r.note || ''])) })
}

export async function POST(req) {
  const uid = await userId()
  if (!uid) return Response.json({ error: 'unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body || !KEY_RE.test(body.key || '')) {
    return Response.json({ error: 'bad request' }, { status: 400 })
  }

  const db = await getDb()
  const saved = db.collection('saved')
  const _id = `${uid}:${body.key}`
  const base = { userId: uid, key: body.key, section: body.key.split(':')[0], at: new Date() }

  if (body.action === 'unsave') {
    await saved.deleteOne({ _id })
    return Response.json({ ok: true })
  }

  if (body.action === 'save' || body.action === 'note') {
    const exists = await saved.countDocuments({ _id })
    if (!exists && (await saved.countDocuments({ userId: uid })) >= MAX_SAVED) {
      return Response.json({ error: 'limit' }, { status: 409 })
    }
    if (body.action === 'save') {
      await saved.updateOne({ _id }, { $setOnInsert: { ...base, note: '' } }, { upsert: true })
    } else {
      const note = String(body.note || '').trim().slice(0, 1000)
      await saved.updateOne(
        { _id },
        { $set: { note, updatedAt: new Date() }, $setOnInsert: base },
        { upsert: true }
      )
    }
    return Response.json({ ok: true })
  }

  return Response.json({ error: 'unknown action' }, { status: 400 })
}