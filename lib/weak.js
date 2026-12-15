// Returns question keys the user is weak on, most urgent first.
export async function getWeakKeys(db, uid) {
  const [reviews, attempts] = await Promise.all([
    db.collection('reviews')
      .find({ userId: uid, lastRating: { $in: ['missed', 'unsure'] } })
      .project({ key: 1, lastRating: 1, updatedAt: 1 })
      .toArray(),
    db.collection('attempts').find({ userId: uid }).sort({ at: 1 }).project({ key: 1, correct: 1 }).toArray(),
  ])

  // latest answer per quiz question
  const latest = new Map()
  for (const a of attempts) latest.set(a.key, a.correct)
  const wrongQuiz = [...latest].filter(([, ok]) => !ok).map(([k]) => k)

  const byRecent = (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
  const missed = reviews.filter((r) => r.lastRating === 'missed').sort(byRecent).map((r) => r.key)
  const unsure = reviews.filter((r) => r.lastRating === 'unsure').sort(byRecent).map((r) => r.key)

  return [...new Set([...missed, ...wrongQuiz, ...unsure])]
}