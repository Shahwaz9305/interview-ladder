import fs from 'node:fs';

// ids of questions you wrote yourself; edit this list
const MANUAL = ['closure', 'props-state'];

const file = 'data/theory.json';
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
let changed = 0;

for (const q of items) {
  if (q.origin) continue;
  q.origin = q.source ? 'github' : MANUAL.includes(q.id) ? 'manual' : 'gemini';
  changed++;
}

fs.writeFileSync(file, JSON.stringify(items, null, 2));
console.log(`Tagged ${changed} questions`);