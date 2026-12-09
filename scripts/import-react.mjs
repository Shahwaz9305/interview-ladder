import fs from 'node:fs';

const BASE = 'https://raw.githubusercontent.com/sudheerj/reactjs-interview-questions/master';
const draftFile = 'data/drafts/theory.json';

const existing = JSON.parse(fs.readFileSync('data/theory.json', 'utf8'));
const drafts = fs.existsSync(draftFile)
  ? JSON.parse(fs.readFileSync(draftFile, 'utf8'))
  : [];

const slug = s =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const FILLER = new Set(['the', 'what', 'how', 'does', 'and', 'for', 'with', 'when', 'why', 'can', 'you', 'your', 'are', 'explain', 'describe']);
const words = t =>
  new Set(
    t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/)
      .map(w => w.replace(/s$/, ''))
      .filter(w => w.length > 2 && !FILLER.has(w))
  );
function similar(a, b) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return false;
  let common = 0;
  for (const w of A) if (B.has(w)) common++;
  return common / (A.size + B.size - common) >= 0.5;
}

const res = await fetch(`${BASE}/README.md`);
if (!res.ok) throw new Error(`Download failed: ${res.status}`);
const lines = (await res.text()).split('\n');

const found = [];
let section = '';
let current = null;

for (const line of lines) {
  const sec = line.match(/^##\s+(.+)/); // "## Core React" (not "###")
  const q = line.match(/^\s*(\d+)\.\s+###\s+(.+)/); // "1.  ### What is React?"

  if (sec || q) {
    if (current) found.push(current);
    current = null;
  }
  if (sec) section = sec[1].trim();
  if (q) current = { section, question: q[2].trim(), body: [] };
  else if (current) current.body.push(line);
}
if (current) found.push(current);

const images = `${BASE}/images/`;
let added = 0;
let skipped = 0;

for (const f of found) {
    const answer = f.body
    .map(line => line.replace(/^(?: {1,4}|\t)/, ''))
    .join('\n')
    .replace(/\*\*\[⬆ Back to Top\]\(#table-of-contents\)\*\*/g, '')
    .replace(/\((?:\.\/)?images\//g, `(${images}`)
    .replace(/src="(?:\.\/)?images\//g, `src="${images}`)
    .trim();
  if (!answer) continue;

  const id = slug(f.question);
  const pool = [...existing, ...drafts].filter(e => e.topic === 'react');
  if (pool.some(e => e.id === id || similar(e.question, f.question))) {
    skipped++;
    continue;
  }

  drafts.push({
    id,
    topic: 'react',
    level: '',
    question: f.question,
    answer,
    example: '',
    code: '',
    format: 'markdown',
    section: f.section,
    origin: 'github',
    source: 'sudheerj/reactjs-interview-questions',
    sourceUrl: 'https://github.com/sudheerj/reactjs-interview-questions',
    license: 'MIT',
  });
  added++;
}

fs.mkdirSync('data/drafts', { recursive: true });
fs.writeFileSync(draftFile, JSON.stringify(drafts, null, 2));
console.log(`Found ${found.length} questions: ${added} added to drafts, ${skipped} skipped as duplicates`);