import fs from 'node:fs';

const file = 'data/theory.json';
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
let fixed = 0;

for (const q of items) {
  // dedented marks answers that are already fixed, so running this twice is safe
  if (q.format !== 'markdown' || q.dedented) continue;
  q.answer = q.answer
    .split('\n')
    .map(line => line.replace(/^(?: {1,4}|\t)/, ''))
    .join('\n')
    .trim();
  q.dedented = true;
  fixed++;
}

fs.writeFileSync(file, JSON.stringify(items, null, 2));
console.log(`Fixed ${fixed} answers`);