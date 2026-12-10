import fs from 'node:fs'

for (const f of ['code', 'output', 'quiz', 'design']) {
  const p = `data/${f}.json`
  const list = JSON.parse(fs.readFileSync(p, 'utf8'))
  let n = 0
  for (const x of list) if (!x.origin) { x.origin = 'manual'; n++ }
  fs.writeFileSync(p, JSON.stringify(list, null, 2))
  console.log(f, 'tagged', n)
}