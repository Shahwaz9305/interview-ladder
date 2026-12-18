'use client'
import { useSyncExternalStore } from 'react'
import { subscribe, getSnapshot, getServerSnapshot, promptInstall, dismissBanner } from '@/lib/install'

export default function InstallPrompt() {
  const { event, banner } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  if (!event || !banner) return null

  return (
    <div
      role="dialog"
      aria-label="Install Interview Ladder"
      className="card fade-up fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center gap-3 p-3 shadow-lg"
    >
      <p className="flex-1 text-sm">Install Interview Ladder to study offline.</p>
      <button onClick={promptInstall} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white">
        Install
      </button>
      <button onClick={dismissBanner} aria-label="Close" className="px-2 text-[var(--muted)]">✕</button>
    </div>
  )
}