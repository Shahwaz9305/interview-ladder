'use client'
import { useEffect, useState } from 'react'
import { signIn, signOut } from 'next-auth/react'

const btn =
  'rounded-full border border-[color:var(--line)] px-3 py-1 text-sm text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]'

export default function AuthButton() {
  const [user, setUser] = useState(undefined) // undefined = loading

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((s) => setUser(s?.user || null))
      .catch(() => setUser(null))
  }, [])

  if (user === undefined) return <span className="inline-block w-20" />

  if (!user) {
    return (
  <button
    onClick={() => signIn('github')}
    className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white transition hover:opacity-90"
  >
    Sign in
  </button>
)
  }

  return (
    <div className="flex items-center gap-2">
      {user.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="h-7 w-7 rounded-full" />
      )}
      <button
        onClick={() => {
          try { localStorage.removeItem('interview-ladder-progress') } catch {}
          navigator.serviceWorker?.controller?.postMessage('clear-pages')
          signOut({ redirectTo: '/' })
        }}
        className={btn}
      >
        Sign out
      </button>
    </div>
  )
}