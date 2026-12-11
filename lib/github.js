const RE = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})\/?$/

export function parseRepo(input) {
  const m = String(input || '').trim().replace(/\.git$/, '').match(RE)
  if (!m) return null
  const [, owner, repo] = m
  if (/^\.+$/.test(repo)) return null
  return { owner, repo }
}

function headers(accept) {
  const h = { Accept: accept, 'User-Agent': 'interview-ladder', 'X-GitHub-Api-Version': '2022-11-28' }
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return h
}

export async function fetchRepo({ owner, repo }) {
  const base = `https://api.github.com/repos/${owner}/${repo}`
  const res = await fetch(base, { headers: headers('application/vnd.github+json') })
  if (res.status === 404) throw new Error('NOT_FOUND')
  if (res.status === 403 || res.status === 429) throw new Error('RATE')
  if (!res.ok) throw new Error('GITHUB_' + res.status)
  const data = await res.json()
  if (data.private) throw new Error('NOT_FOUND')

  const [langRes, readmeRes] = await Promise.all([
    fetch(`${base}/languages`, { headers: headers('application/vnd.github+json') }),
    fetch(`${base}/readme`, { headers: headers('application/vnd.github.raw+json') }),
  ])
  const languages = langRes.ok ? Object.keys(await langRes.json()).slice(0, 5) : []
  const readme = readmeRes.ok ? (await readmeRes.text()).slice(0, 6000) : ''

  return {
    name: data.name,
    description: data.description || '',
    url: data.html_url,
    topics: Array.isArray(data.topics) ? data.topics.slice(0, 5) : [],
    languages,
    readme,
  }
}