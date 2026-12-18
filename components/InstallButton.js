'use client'
import { useSyncExternalStore } from 'react'
import { subscribe, getSnapshot, getServerSnapshot, promptInstall } from '@/lib/install'

export default function InstallButton({ className = '' }) {
  const { event } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  if (!event) return null
  return (
    <button onClick={promptInstall} className={className}>
      ⬇ Install app
    </button>
  )
}