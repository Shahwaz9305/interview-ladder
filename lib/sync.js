let signedIn = false

export const setSignedIn = (v) => { signedIn = v }
export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

// Fire-and-forget; does nothing when signed out
export function send(body) {
  if (!signedIn) return
  fetch('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, day: today() }),
  }).catch(() => {})
}
export const isSignedIn = () => signedIn