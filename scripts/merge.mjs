import fs from 'node:fs';

const main = JSON.parse(fs.readFileSync('data/theory.json', 'utf8'));
const drafts = JSON.parse(fs.readFileSync('data/drafts/theory.json', 'utf8'));
const ids = new Set(main.map(q => q.id));
const fresh = drafts.filter(d => !ids.has(d.id));

fs.writeFileSync('data/theory.json', JSON.stringify([...main, ...fresh], null, 2));
fs.writeFileSync('data/drafts/theory.json', '[]');
console.log(`Merged ${fresh.length} questions`);