'use server'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { getDb } from '@/lib/db'

export async function removeSaved(fd) {
  const session = await auth()
  const uid = session?.user?.id
  const key = String(fd.get('key') || '')
  if (!uid || !/^(theory|code|output|quiz):[\w.-]{1,120}$/.test(key)) return
  const db = await getDb()
  await db.collection('saved').deleteOne({ _id: `${uid}:${key}` })
  revalidatePath('/saved')
}