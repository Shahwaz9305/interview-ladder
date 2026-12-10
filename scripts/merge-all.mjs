import fs from 'node:fs';

const read = (file, fallback) =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;

for (const section of ['theory', 'code', 'output', 'quiz']) {
  const main = read(`data/${section}.json`, []);
  const drafts = read(`data/drafts/${section}.json`, []);
  const ids = new Set(main.map(q => q.id));
  const fresh = drafts.filter(d => !ids.has(d.id));
  fs.writeFileSync(`data/${section}.json`, JSON.stringify([...main, ...fresh], null, 2));
  fs.writeFileSync(`data/drafts/${section}.json`, '[]');
  console.log(`${section}: merged ${fresh.length}`);
}

const revise = read('data/revise.json', {});
const drafts = read('data/drafts/revise.json', {});
let added = 0;
for (const [topic, points] of Object.entries(drafts)) {
  const current = revise[topic] || [];
  const fresh = points.filter(p => !current.includes(p));
  revise[topic] = [...current, ...fresh];
  added += fresh.length;
}
fs.writeFileSync('data/revise.json', JSON.stringify(revise, null, 2));
fs.writeFileSync('data/drafts/revise.json', '{}');
console.log(`revise: merged ${added} points`);