'use client'
import { useSyncExternalStore } from 'react'
import { today } from '@/lib/sync'

const EMPTY = {}
let state = EMPTY // key -> { box, dueDay }
const listeners = new Set()

function set(next) {
  state = next
  listeners.forEach((l) => l())
}
function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useReview() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY)
}

export function loadReviews(items) {
  set({ ...items })
}

export async function rateItem(key, rating, { auto = false } = {}) {
  const res = await fetch('/api/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'rate', key, rating, auto, day: today() }),
  })
  if (!res.ok) throw new Error('rate failed')
  const data = await res.json()
  if (data.box) set({ ...state, [key]: { box: data.box, dueDay: data.dueDay } })
  return data
}