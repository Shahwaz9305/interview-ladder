'use client'
import { useSyncExternalStore } from 'react'
import { signIn } from 'next-auth/react'
import { isSignedIn } from '@/lib/sync'

const EMPTY = {}
let state = EMPTY // key -> note (string)
const listeners = new Set()

function set(next) {
  state = next
  listeners.forEach((l) => l())
}
function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useSaved() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY)
}

export function loadSaved(items) {
  set({ ...items })
}

async function post(body) {
  const res = await fetch('/api/saved', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error('save failed')
}

export async function toggleSaved(key) {
  if (!isSignedIn()) { signIn('github'); return }
  const before = state
  const next = { ...before }
  if (key in before) {
    delete next[key]
    set(next)
    try { await post({ action: 'unsave', key }) } catch { set(before) }
  } else {
    next[key] = ''
    set(next)
    try { await post({ action: 'save', key }) } catch { set(before) }
  }
}

export async function saveNote(key, note) {
  if (!isSignedIn()) { signIn('github'); return }
  const before = state
  set({ ...before, [key]: note })
  try { await post({ action: 'note', key, note }) } catch { set(before) }
}

export async function unsave(key) {
  const before = state
  const next = { ...before }
  delete next[key]
  set(next)
  try { await post({ action: 'unsave', key }) } catch { set(before) }
}