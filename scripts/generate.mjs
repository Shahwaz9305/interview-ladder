import fs from 'node:fs';
import vm from 'node:vm';

const key = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;
const LEVELS = ['Beginner', 'Mid', 'Senior'];

const outline = JSON.parse(fs.readFileSync('scripts/outline.json', 'utf8'));
const existing = JSON.parse(fs.readFileSync('data/theory.json', 'utf8'));
const draftFile = 'data/drafts/theory.json';
const drafts = fs.existsSync(draftFile)
  ? JSON.parse(fs.readFileSync(draftFile, 'utf8'))
  : [];

const validTopics = [
  ...fs.readFileSync('data/topics.js', 'utf8').matchAll(/slug:\s*['"]([^'"]+)['"]/g),
].map(m => m[1]);

const slug = s =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const FILLER = new Set(['the', 'what', 'how', 'does', 'and', 'for', 'with', 'when', 'why', 'can', 'you', 'your', 'are', 'explain', 'describe']);

function words(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .map(w => w.replace(/s$/, ''))
      .filter(w => w.length > 2 && !FILLER.has(w))
  );
}

function similar(a, b) {
  const A = words(a);
  const B = words(b);
  if (!A.size || !B.size) return false;
  let common = 0;
  for (const w of A) if (B.has(w)) common++;
  return common / (A.size + B.size - common) >= 0.5;
}

function cleanCode(code, topic) {
  if (typeof code !== 'string') return '';
  const text = code.replace(/^```\w*\s*/, '').replace(/```\s*$/, '').trim();
  if (text && topic !== 'react') {
    try {
      new vm.Script(text);
    } catch {
      console.log('  warning: a code example may have a syntax error, check it');
    }
  }
  return text;
}

function save() {
  fs.mkdirSync('data/drafts', { recursive: true });
  fs.writeFileSync(draftFile, JSON.stringify(drafts, null, 2));
}

async function ask(prompt) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    const text = await res.text();

    if (res.ok) {
      return JSON.parse(text).candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    }

    // the daily limit will not clear in seconds, so stop at once
    if (text.includes('PerDay')) throw new Error('DAILY_QUOTA');

    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      console.log(`Status ${res.status}, retrying in ${attempt * 5}s...`);
      await new Promise(r => setTimeout(r, attempt * 5000));
      continue;
    }
    throw new Error(`Gemini error ${res.status}: ${text.slice(0, 300)}`);
  }
}

for (const { topic, level, subject, count } of outline) {
  if (!validTopics.includes(topic) || !LEVELS.includes(level)) {
    console.log(
      `Skipped "${subject}": topic must be one of ${validTopics.join(', ')} and level one of ${LEVELS.join(', ')}`
    );
    continue;
  }

  const known = [...existing, ...drafts]
    .filter(q => q.topic === topic)
    .map(q => q.question)
    .slice(-60);
  const avoid = known.length
    ? `\nDo not repeat or reword any of these existing questions:\n- ${known.join('\n- ')}`
    : '';

  const language = topic === 'react' ? 'JavaScript with JSX' : 'JavaScript';
  const prompt = `Write ${count} ${level}-level interview questions about "${subject}" for ${topic}.
Use your own words. Each needs an accurate answer of 2 to 3 sentences, a one-sentence real-life example, and a short code example of 4 to 12 lines in ${language} that shows the idea. Give plain code only, with no markdown fences, and use an empty string if code would not help.${avoid}
Return only a JSON array of objects with exactly these keys: "question", "answer", "example", "code".`;

  let items;
  try {
    items = JSON.parse(await ask(prompt));
  } catch (error) {
    if (error.message === 'DAILY_QUOTA') {
      console.log('Daily free quota reached. Stopping. Your drafts so far are saved.');
      console.log('Try again tomorrow, or change GEMINI_MODEL in .env.local to another model.');
      break;
    }
    console.log(`${subject}: skipped (${error.message})`);
    continue;
  }

  let added = 0;
  let duplicates = 0;
  for (const q of Array.isArray(items) ? items : []) {
    if (![q.question, q.answer, q.example].every(v => typeof v === 'string' && v)) continue;

    const id = slug(q.question);
    const pool = [...existing, ...drafts].filter(e => e.topic === topic);
    if (pool.some(e => e.id === id || similar(e.question, q.question))) {
      duplicates++;
      continue;
    }

    drafts.push({
      id,
      topic,
      level,
      origin: 'gemini',
      question: q.question,
      answer: q.answer,
      example: q.example,
      code: cleanCode(q.code, topic),
    });
    added++;
  }

  save();
  console.log(`${subject}: ${added} new drafts, ${duplicates} duplicates skipped (saved)`);
}

save();
console.log(`Total drafts waiting: ${drafts.length}`);