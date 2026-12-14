'use client'
import { useEffect } from 'react'
import { setSignedIn, send } from '@/lib/sync'
import { getLocalKeys, mergeProgress } from '@/hooks/useProgress'
import { loadSaved } from '@/hooks/useSaved'
import { loadReviews } from '@/hooks/useReview'

export default function SyncProvider() {
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const session = await (await fetch('/api/auth/session')).json()
        if (cancelled || !session?.user) return
        setSignedIn(true)

        const [progressRes, savedRes, reviewRes] = await Promise.all([
          fetch('/api/progress'),
          fetch('/api/saved'),
          fetch('/api/review'),
        ])

        if (savedRes.ok) loadSaved((await savedRes.json()).items)
        if (reviewRes.ok) loadReviews((await reviewRes.json()).items)

        if (progressRes.ok) {
          const { keys } = await progressRes.json()
          const have = new Set(keys)
          const missing = getLocalKeys().filter((k) => !have.has(k))
          if (missing.length) send({ action: 'import', keys: missing })
          mergeProgress(keys)
        }
      } catch {}
    })()
    return () => { cancelled = true }
  }, [])
  return null
}