import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import quiz from '@/data/quiz.json'

const DATA = { theory, code, output, quiz }
const index = {}
for (const [section, list] of Object.entries(DATA)) {
  for (const x of list) index[`${section}:${x.id}`] = { section, item: x }
}

export function toCard(key) {
  const e = index[key]
  if (!e) return null
  const { section, item: x } = e
  const base = {
    key, section, topic: x.topic,
    title: '', frontCode: '', options: [], backText: '', backCode: '', extra: '', md: false,
  }
  if (section === 'theory') {
    return { ...base, title: x.question, backText: x.answer, md: x.format === 'markdown',
      extra: x.example ? `Real-life example: ${x.example}` : '', backCode: x.code || '' }
  }
  if (section === 'code') {
    return { ...base, title: `Explain this and write it: ${x.title}`, backText: x.use, backCode: x.code }
  }
  if (section === 'output') {
    return { ...base, title: 'What is the output?', frontCode: x.code, backCode: x.answer, backText: x.why }
  }
  return { ...base, title: x.question, frontCode: x.code || '', options: x.options,
    backText: `Answer: ${x.options[x.correct]}\n\n${x.why}` }
}