export const STATUSES = [
  ['wishlist', 'Wishlist'],
  ['applied', 'Applied'],
  ['screening', 'Screening'],
  ['interview', 'Interview'],
  ['offer', 'Offer'],
  ['rejected', 'Rejected'],
  ['withdrawn', 'Withdrawn'],
]
export const STATUS_KEYS = STATUSES.map((s) => s[0])
export const STATUS_LABEL = Object.fromEntries(STATUSES)
export const ACTIVE = ['applied', 'screening', 'interview']

export const TONE = {
  wishlist: 'text-slate-300',
  applied: 'text-sky-400',
  screening: 'text-violet-400',
  interview: 'text-amber-400',
  offer: 'text-emerald-400',
  rejected: 'text-rose-400',
  withdrawn: 'text-slate-400',
}

export const TZ = 'Asia/Kolkata' // same as the dashboard

export const daysBetween = (a, b) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000)

// only http(s) links are kept, so a "javascript:" link can never be stored
export function safeUrl(input) {
  try {
    const u = new URL(String(input || '').trim())
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href.slice(0, 500) : ''
  } catch {
    return ''
  }
}