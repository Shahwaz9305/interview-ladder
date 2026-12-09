import fs from 'node:fs';
import { ask } from './gemini.mjs';

const file = 'data/drafts/theory.json';
const drafts = JSON.parse(fs.readFileSync(file, 'utf8'));
const todo = drafts.filter(q => q.level === '');
const LEVELS = ['Beginner', 'Mid', 'Senior'];
console.log(`${todo.length} questions need a level`);

for (let i = 0; i < todo.length; i += 60) {
  const batch = todo.slice(i, i + 60);
  const prompt = `Label each React interview question as "Beginner", "Mid" or "Senior" by how much experience it expects.
Return only a JSON array of objects with exactly these keys: "id", "level".

${JSON.stringify(batch.map(q => ({ id: q.id, question: q.question })))}`;

  try {
    for (const r of JSON.parse(await ask(prompt))) {
      const q = batch.find(b => b.id === r.id);
      if (q && LEVELS.includes(r.level)) q.level = r.level;
    }
    fs.writeFileSync(file, JSON.stringify(drafts, null, 2));
    console.log(`Batch ${i / 60 + 1} done (saved)`);
  } catch (error) {
    console.log(`Stopped: ${error.message}. Run it again later to continue.`);
    break;
  }
}