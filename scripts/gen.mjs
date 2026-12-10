import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { ask } from './gemini.mjs';

const SECTIONS = ['theory', 'code', 'output', 'quiz'];
const LEVELS = ['Beginner', 'Mid', 'Senior'];

// options: --max 15   --topic react   --level Mid
const args = process.argv.slice(2);
const opt = name => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const maxRequests = Number(opt('max')) || Infinity;
const onlyTopic = opt('topic');
const onlyLevel = opt('level');

const read = (file, fallback) =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
fs.mkdirSync('data/drafts', { recursive: true });

const outline = read('scripts/outline.json', []);
const main = {};
const drafts = {};
for (const s of SECTIONS) {
  main[s] = read(`data/${s}.json`, []);
  drafts[s] = read(`data/drafts/${s}.json`, []);
}
const revise = read('data/revise.json', {});
const reviseDrafts = read('data/drafts/revise.json', {});
const log = read('scripts/generated-log.json', {});

const validTopics = [
  ...fs.readFileSync('data/topics.js', 'utf8').matchAll(/slug:\s*['"]([^'"]+)['"]/g),
].map(m => m[1]);

function save() {
  for (const s of SECTIONS) {
    fs.writeFileSync(`data/drafts/${s}.json`, JSON.stringify(drafts[s], null, 2));
  }
  fs.writeFileSync('data/drafts/revise.json', JSON.stringify(reviseDrafts, null, 2));
  fs.writeFileSync('scripts/generated-log.json', JSON.stringify(log, null, 2));
}

// ---------- helpers ----------
const str = v => typeof v === 'string' && v.trim() !== '';
const list = v => (Array.isArray(v) ? v : []);
const hash = text => crypto.createHash('sha1').update(text).digest('hex').slice(0, 8);
const slug = s =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || hash(s);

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

const stripFences = code =>
  String(code ?? '').replace(/^```\w*\s*/, '').replace(/```\s*$/, '').trim();

function cleanCode(code, topic) {
  const text = stripFences(code);
  if (text && topic !== 'react') {
    try {
      new vm.Script(text);
    } catch {
      console.log('  warning: a code example may have a syntax error, check it');
    }
  }
  return text;
}

function shuffleOptions(options, correctIndex) {
  const tagged = options.map((text, i) => ({ text, ok: i === correctIndex }));
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return { options: tagged.map(o => o.text), correct: tagged.findIndex(o => o.ok) };
}

// ---------- running output questions safely ----------
const BLOCKED =
  /\b(require|import|eval|fetch|XMLHttpRequest|child_process|Worker)\b|process\s*\.\s*(exit|env|argv|kill|binding|chdir|abort)|new\s+Function|\bFunction\s*\(/;

const cleanOutput = text =>
  text.replace(/\r/g, '').trim().split('\n').map(l => l.trimEnd()).join('\n');

function run(code) {
  return execFileSync(process.execPath, ['--permission', '-e', code], {
    timeout: 5000,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 100 * 1024,
  });
}

try {
  if (cleanOutput(run('console.log(1)')) !== '1') throw new Error('unexpected output');
} catch (error) {
  console.log('Cannot run snippets safely with the --permission flag (needs Node 22.13 or newer).');
  console.log(error.message);
  process.exit(1);
}

// ---------- duplicates ----------
const LABEL = {
  theory: q => q.question,
  code: q => q.title,
  output: q => q.code.split('\n')[0],
  quiz: q => q.question,
};

function known(section, topic, limit) {
  return [...main[section], ...drafts[section]]
    .filter(q => q.topic === topic)
    .map(LABEL[section])
    .slice(-limit);
}

function isDuplicate(section, topic, item) {
  const pool = [...main[section], ...drafts[section]].filter(e => e.topic === topic);
  if (section === 'output') {
    const squash = c => c.replace(/\s+/g, '');
    return pool.some(e => e.id === item.id || squash(e.code) === squash(item.code));
  }
  return pool.some(e => e.id === item.id || similar(LABEL[section](e), LABEL[section](item)));
}

function avoidList(topic) {
  const lines = [];
  for (const [section, limit] of [['theory', 40], ['code', 20], ['output', 15], ['quiz', 30]]) {
    const items = known(section, topic, limit);
    if (items.length) lines.push(`${section}:\n- ${items.join('\n- ')}`);
  }
  return lines.length ? `\nDo not repeat or reword any of these existing items:\n${lines.join('\n')}` : '';
}

function buildPrompt({ topic, level, subject, count }) {
  const language = topic === 'react' ? 'JavaScript with JSX' : 'JavaScript';
  const reactNote =
    topic === 'react'
      ? ' For React, snippets may use hooks and JSX, and the answer lists the console.log lines in order.'
      : '';
  return `You write interview-preparation content for "${subject}" (${topic}, ${level} level).
Use your own words and be accurate.
Return ONE JSON object with exactly these four keys:
"theory": array of ${count || 6} items {"question","answer","example","code"}. answer: 2 to 3 sentences. example: one sentence about real life. code: a 4 to 12 line ${language} example in plain text with no markdown fences, or an empty string.
"code": array of 2 items {"title","use","code"}. A reusable, complete ${language} snippet of 6 to 20 lines, in plain text with no markdown fences. use: one sentence on when to use it.
"output": array of 4 items {"code","answer","why"}. "What is the output?" questions. The code must be self-contained and deterministic, print only with console.log of strings or numbers, one value per line, and avoid require, import, network, files, Math.random and Date. answer: the exact printed lines. why: one or two sentences.${reactNote}
"quiz": array of 6 items {"question","options","correctIndex","why"}. options: exactly 4 short, plausible choices. correctIndex: 0 to 3. why: one sentence.${avoidList(topic)}`;
}

// ---------- main loop ----------
let used = 0;
let quotaHit = false;

for (const entry of outline) {
  const { topic, level, subject } = entry;
  if (used >= maxRequests || quotaHit) break;
  if (!validTopics.includes(topic) || !LEVELS.includes(level)) {
    console.log(`Skipped "${subject}": check topic and level in outline.json`);
    continue;
  }
  if ((onlyTopic && topic !== onlyTopic) || (onlyLevel && level !== onlyLevel)) continue;
  const key = `${topic}|${level}|${subject}`;
  if (log[key]) continue;

  let data;
  try {
    used++;
    data = JSON.parse(await ask(buildPrompt(entry)));
  } catch (error) {
    if (error.message === 'DAILY_QUOTA') {
      console.log('Daily free quota reached. Everything so far is saved.');
      console.log('Try again tomorrow, or change GEMINI_MODEL in .env.local.');
      quotaHit = true;
      break;
    }
    console.log(`${subject}: skipped (${error.message})`);
    continue;
  }

  const added = { theory: 0, code: 0, output: 0, quiz: 0 };
  let rejected = 0;
  const add = (section, item) => {
    if (isDuplicate(section, topic, item)) return;
    drafts[section].push({ ...item, origin: 'gemini' });
    added[section]++;
  };

  for (const q of list(data.theory)) {
    if (![q.question, q.answer, q.example].every(str)) continue;
    add('theory', {
      id: slug(q.question), topic, level,
      question: q.question, answer: q.answer, example: q.example,
      code: cleanCode(q.code, topic),
    });
  }

  for (const q of list(data.code)) {
    if (![q.title, q.use, q.code].every(str)) continue;
    add('code', { id: slug(q.title), topic, level, title: q.title, use: q.use, code: cleanCode(q.code, topic) });
  }

  for (const q of list(data.output)) {
    if (![q.code, q.answer, q.why].every(str)) continue;
    const code = stripFences(q.code);
    let verified = false;
    if (topic !== 'react') {
      if (BLOCKED.test(code)) { rejected++; continue; }
      try {
        if (cleanOutput(run(code)) !== cleanOutput(q.answer)) { rejected++; continue; }
      } catch {
        rejected++;
        continue;
      }
      verified = true;
    }
    add('output', {
      id: `${slug(code.split('\n')[0])}-${hash(code)}`, topic, level,
      code, answer: cleanOutput(q.answer), why: q.why, verified,
    });
  }

  for (const q of list(data.quiz)) {
    const options = list(q.options);
    if (!str(q.question) || !str(q.why)) continue;
    if (options.length !== 4 || !options.every(str) || new Set(options).size !== 4) continue;
    if (![0, 1, 2, 3].includes(q.correctIndex)) continue;
    const shuffled = shuffleOptions(options, q.correctIndex);
    add('quiz', { id: slug(q.question), topic, level, question: q.question, ...shuffled, why: q.why });
  }

  log[key] = true;
  save();
  console.log(
    `${subject}: theory +${added.theory}, code +${added.code}, output +${added.output}, quiz +${added.quiz}` +
      (rejected ? ` (${rejected} output questions dropped: answer did not match a real run)` : '')
  );
}

// ---------- quick revise points, one request per topic ----------
const topicsInOutline = [...new Set(outline.map(e => e.topic))].filter(
  t => validTopics.includes(t) && (!onlyTopic || t === onlyTopic)
);

for (const topic of topicsInOutline) {
  if (used >= maxRequests || quotaHit) break;
  const key = `revise|${topic}`;
  if (log[key]) continue;

  const subjects = outline.filter(e => e.topic === topic).map(e => e.subject);
  const pool = [...(revise[topic] || []), ...(reviseDrafts[topic] || [])];
  const avoid = pool.length ? `\nDo not repeat or reword these:\n- ${pool.join('\n- ')}` : '';
  const prompt = `Write 10 short revision points, one sentence each, that someone should remember the day before a ${topic} interview. Cover: ${subjects.join('; ')}. Be accurate and use your own words.${avoid}
Return only a JSON array of strings.`;

  try {
    used++;
    const points = list(JSON.parse(await ask(prompt)));
    let added = 0;
    for (const p of points) {
      if (!str(p) || pool.some(e => similar(e, p))) continue;
      (reviseDrafts[topic] ||= []).push(p.trim());
      pool.push(p);
      added++;
    }
    log[key] = true;
    save();
    console.log(`Quick revise for ${topic}: +${added} points`);
  } catch (error) {
    if (error.message === 'DAILY_QUOTA') {
      console.log('Daily free quota reached. Everything so far is saved.');
      quotaHit = true;
      break;
    }
    console.log(`Quick revise for ${topic}: skipped (${error.message})`);
  }
}

save();
const left = outline.filter(e => !log[`${e.topic}|${e.level}|${e.subject}`]).length;
console.log(`Requests used: ${used}. Outline lines still to do: ${left}.`);