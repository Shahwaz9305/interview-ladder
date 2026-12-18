'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { saveLastRead } from '@/lib/lastRead'

export default function LastRead() {
  const pathname = usePathname()

  // 1. remember the last question you opened
  useEffect(() => {
    function onToggle(e) {
      const d = e.target
      if (!(d instanceof HTMLDetailsElement) || !d.open) return
      const card = d.closest('[data-qkey]')
      if (!card || !card.id) return
      saveLastRead({
        id: card.id,
        key: card.dataset.qkey,
        title: (card.dataset.qtitle || '').slice(0, 140),
        path: location.pathname + location.search,
        at: Date.now(),
      })
    }
    // "toggle" does not bubble, so listen in the capture phase
    document.addEventListener('toggle', onToggle, true)
    return () => document.removeEventListener('toggle', onToggle, true)
  }, [])

  // 2. arriving with #q-... opens that question, scrolls to it and highlights it
  useEffect(() => {
    let hash = ''
    try {
      hash = decodeURIComponent(location.hash.slice(1))
    } catch {
      return
    }
    if (!hash.startsWith('q-')) return

    let tries = 0
    let hideTimer
    const poll = setInterval(() => {
      const el = document.getElementById(hash)
      if (!el && ++tries <= 20) return
      clearInterval(poll)
      if (!el) return
      const details = el instanceof HTMLDetailsElement ? el : el.querySelector('details')
      if (details) details.open = true
      el.scrollIntoView({ block: 'center' })
      el.classList.add('resume-highlight')
      hideTimer = setTimeout(() => el.classList.remove('resume-highlight'), 2500)
    }, 100)

    return () => {
      clearInterval(poll)
      clearTimeout(hideTimer)
    }
  }, [pathname])

  return null
}