import fs from 'node:fs';
import vm from 'node:vm';

const key = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;
const file = 'data/theory.json';
const items = JSON.parse(fs.readFileSync(file, 'utf8'));
const todo = items.filter(q => q.code === undefined);
console.log(`${todo.length} questions need code`);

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
    if (res.ok) {
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      console.log(`Status ${res.status}, retrying in ${attempt * 5}s...`);
      await new Promise(r => setTimeout(r, attempt * 5000));
      continue;
    }
    throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
  }
}

function cleanCode(code, topic, id) {
  if (typeof code !== 'string') return '';
  const text = code.replace(/^```\w*\s*/, '').replace(/```\s*$/, '').trim();
  if (text && topic !== 'react') {
    try {
      new vm.Script(text);
    } catch {
      console.log(`  warning: "${id}" may have a syntax error, check it`);
    }
  }
  return text;
}

for (let i = 0; i < todo.length; i += 8) {
  const batch = todo.slice(i, i + 8);
  const prompt = `For each interview question below, write a short code example of 4 to 12 lines that demonstrates the answer. Use JavaScript (with JSX for React). Give plain code only, with no markdown fences, and use an empty string if code would not help.
Return only a JSON array of objects with exactly these keys: "id", "code".

${JSON.stringify(batch.map(({ id, topic, question, answer }) => ({ id, topic, question, answer })), null, 2)}`;

  let result;
  try {
    result = JSON.parse(await ask(prompt));
  } catch (error) {
    console.log(`Batch ${i / 8 + 1} skipped (${error.message})`);
    continue;
  }

  for (const r of Array.isArray(result) ? result : []) {
    const q = batch.find(b => b.id === r.id);
    if (q) q.code = cleanCode(r.code, q.topic, q.id);
  }
  console.log(`Batch ${i / 8 + 1} done`);
}

fs.writeFileSync(file, JSON.stringify(items, null, 2));