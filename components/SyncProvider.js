'use client'
import { useEffect } from 'react'
import { setSignedIn, send } from '@/lib/sync'
import { getLocalKeys, mergeProgress } from '@/hooks/useProgress'

export default function SyncProvider() {
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const session = await (await fetch('/api/auth/session')).json()
        if (cancelled || !session?.user) return
        setSignedIn(true)

        const res = await fetch('/api/progress')
        if (!res.ok) return
        const { keys } = await res.json()

        const have = new Set(keys)
        const missing = getLocalKeys().filter((k) => !have.has(k))
        if (missing.length) send({ action: 'import', keys: missing })
        mergeProgress(keys)
      } catch {}
    })()
    return () => { cancelled = true }
  }, [])
  return null
}