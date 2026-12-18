'use client'
import { useSyncExternalStore } from 'react'

const KEY = 'interview-ladder-theme'

// The theme lives on <html data-theme="..."> (set before first paint by a tiny script in layout.tsx),
// so we read it from there instead of keeping a second copy in React state.
function subscribe(cb) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => mo.disconnect()
}
const getSnapshot = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const getServerSnapshot = () => 'dark'

export default function ThemeToggle({ className = '' }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const light = theme === 'light'

  function toggle() {
    const next = light ? 'dark' : 'light'
    const root = document.documentElement
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-anim') // smooth colour fade, only during the switch
      setTimeout(() => root.classList.remove('theme-anim'), 450)
    }
    root.dataset.theme = next
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* storage blocked: the choice just won't be remembered */
    }
    // keep the phone's address-bar colour in step
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', next === 'light' ? '#f7f8fc' : '#0b0d1a'))
  }

  const icon = 'absolute h-[18px] w-[18px] transition-all duration-300'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Light mode"
      title={light ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={toggle}
      className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-foreground transition hover:bg-foreground/5 active:scale-90 ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`${icon} ${light ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`} aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`${icon} ${light ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  )
}