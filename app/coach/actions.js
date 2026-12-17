'use server'
import { auth } from '@/auth'
import { getFeedback } from '@/lib/coach'

export async function requestFeedback(formData) {
  const session = await auth()
  const uid = session?.user?.id
  if (!uid) return { error: 'Please sign in first.' }

  const qid = String(formData.get('qid') || '')
  const answer = String(formData.get('answer') || '').trim()
  return getFeedback(uid, qid, answer)
}