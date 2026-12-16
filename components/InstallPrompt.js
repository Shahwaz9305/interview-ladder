'use client'
import { useEffect, useState } from 'react'

const KEY = 'interview-ladder-install-dismissed'

export default function InstallPrompt() {
  const [evt, setEvt] = useState(null)

  useEffect(() => {
    function onPrompt(e) {
      e.preventDefault() // hide the browser's own mini-bar, we show ours
      try {
        if (localStorage.getItem(KEY)) return
      } catch { /* storage blocked */ }
      setEvt(e)
    }
    const onInstalled = () => setEvt(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!evt) return null

  async function install() {
    evt.prompt()
    await evt.userChoice
    setEvt(null)
  }
  function dismiss() {
    try { localStorage.setItem(KEY, '1') } catch { /* storage blocked */ }
    setEvt(null)
  }

  return (
    <div className="card fade-up fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-center gap-3 p-3">
      <p className="flex-1 text-sm">Install Interview Ladder to revise offline.</p>
      <button
        type="button"
        onClick={install}
        className="rounded-lg bg-[color:var(--accent)] px-3 py-1.5 text-sm font-medium text-white"
      >
        Install
      </button>
      <button type="button" onClick={dismiss} aria-label="Not now" className="text-sm text-[color:var(--muted)]">
        ✕
      </button>
    </div>
  )
}