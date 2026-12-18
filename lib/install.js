const KEY = 'interview-ladder-install-dismissed-at'
const WEEK = 7 * 24 * 60 * 60 * 1000
const SERVER = { event: null, banner: false }

let state = SERVER
const listeners = new Set()

function set(next) {
  state = next
  listeners.forEach((l) => l())
}

function recentlyDismissed() {
  try {
    const t = Number(localStorage.getItem(KEY))
    return t > 0 && Date.now() - t < WEEK
  } catch {
    return true // storage blocked: don't nag
  }
}

export const subscribe = (cb) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
export const getSnapshot = () => state
export const getServerSnapshot = () => SERVER

// closing the banner hides only the banner; the Install button stays
export function dismissBanner() {
  try {
    localStorage.setItem(KEY, String(Date.now()))
  } catch {
    /* storage blocked */
  }
  set({ ...state, banner: false })
}

export async function promptInstall() {
  const event = state.event
  if (!event) return
  set({ event: null, banner: false }) // the browser lets an event be used only once
  event.prompt()
  await event.userChoice
}

// Listen as soon as this file loads, so the event is not missed before React is ready
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    set({ event: e, banner: !recentlyDismissed() })
  })
  window.addEventListener('appinstalled', () => set(SERVER))
}