import fs from 'node:fs'

const URLS = [
  'https://raw.githubusercontent.com/lydiahallie/javascript-questions/master/README.md',
  'https://raw.githubusercontent.com/lydiahallie/javascript-questions/main/README.md',
]
const SOURCE = 'lydiahallie/javascript-questions'
const SOURCE_URL = 'https://github.com/lydiahallie/javascript-questions'

async function getReadme() {
  for (const u of URLS) {
    const r = await fetch(u)
    if (r.ok) return r.text()
  }
  throw new Error('Could not download README (check branch name)')
}

const clean = (s) => s.replace(/<\/?(details|summary|p|b)[^>]*>/g, '').replace(/`/g, '').trim()

function parse(md) {
  const parts = md.split(/^######\s+(?=\d+\.)/m).slice(1)
  const items = []
  for (const part of parts) {
    const head = part.match(/^(\d+)\.\s*(.*)/)
    if (!head) continue
    const n = head[1]
    const question = clean(head[2])

    const fence = part.match(/```[a-zA-Z]*\n([\s\S]*?)```/)
    const code = fence ? fence[1].replace(/\s+$/, '') : ''

    const options = []
    for (const m of part.matchAll(/^-\s+([A-E]):\s*(.*)$/gm)) {
      options[m[1].charCodeAt(0) - 65] = clean(m[2])
    }
    const ans = part.match(/####\s*Answer:\s*([A-E])/)
    if (!ans || options.length < 2 || options.some((o) => o === undefined)) {
      console.log('skip', n, '(could not parse)')
      continue
    }
    const correct = ans[1].charCodeAt(0) - 65
    if (!options[correct]) { console.log('skip', n, '(bad answer letter)'); continue }

    const after = part.split(/####\s*Answer:\s*[A-E]/)[1] || ''
    const why = clean(after.split(/^---\s*$/m)[0]).replace(/\n{3,}/g, '\n\n')

    items.push({
      id: `js-gh-${n}`,
      topic: 'javascript',
      level: '',
      question,
      code,
      options,
      correct,
      why,
      origin: 'github',
      source: SOURCE,
      sourceUrl: SOURCE_URL,
      license: 'MIT',
    })
  }
  return items
}

const md = await getReadme()
const incoming = parse(md)
const file = 'data/quiz.json'
const existing = JSON.parse(fs.readFileSync(file, 'utf8'))
const kept = existing.filter((x) => !String(x.id).startsWith('js-gh-'))
fs.writeFileSync(file, JSON.stringify([...kept, ...incoming], null, 2))
console.log(`Imported ${incoming.length} questions. Quiz total: ${kept.length + incoming.length}`)