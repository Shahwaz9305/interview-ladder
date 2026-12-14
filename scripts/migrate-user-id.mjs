import { MongoClient } from 'mongodb'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const [newId, ...olds] = args.filter((a) => !a.startsWith('--'))

const client = new MongoClient(process.env.MONGODB_URI)
await client.connect()
const db = client.db('prepsite')
const cols = ['progress', 'attempts', 'projects', 'projectQuestions', 'generations']

if (!newId || olds.length === 0) {
  console.log('Usage: node --env-file=.env.local scripts/migrate-user-id.mjs <newId> <oldId> [oldId...] [--apply]\n')
  for (const c of cols) console.log(c, await db.collection(c).distinct('userId'))
  await client.close()
  process.exit(0)
}

for (const c of cols) {
  const n = await db.collection(c).countDocuments({ userId: { $in: olds } })
  console.log(`${c}: ${n} documents under the old ids`)
}
if (!apply) { console.log('\nDry run. Add --apply to move them.'); await client.close(); process.exit(0) }

for (const c of ['attempts', 'projects', 'projectQuestions', 'generations']) {
  const r = await db.collection(c).updateMany({ userId: { $in: olds } }, { $set: { userId: newId } })
  console.log(c, 'moved', r.modifiedCount)
}

// progress has the user id inside _id, so each document is rewritten
const progress = db.collection('progress')
const rows = await progress.find({ userId: { $in: olds } }).toArray()
if (rows.length) {
  await progress.bulkWrite(
    rows.map((r) => {
      const { _id, ...rest } = r
      return {
        updateOne: {
          filter: { _id: `${newId}:${r.key}` },
          update: { $setOnInsert: { ...rest, userId: newId } },
          upsert: true,
        },
      }
    })
  )
  await progress.deleteMany({ userId: { $in: olds } })
}
console.log('progress rewritten:', rows.length)
await client.close()