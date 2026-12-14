// topic: where your question bank covers it. null = a gap (no questions yet).
export const SKILLS = [
  { label: 'JavaScript', re: /\b(?:javascript|ecmascript|es6|es2015)\b/gi, topic: 'javascript' },
  { label: 'React', re: /\breact(?:\.?js)?\b/gi, topic: 'react' },
  { label: 'Redux', re: /\bredux(?:\s+toolkit)?\b/gi, topic: 'react' },
  { label: 'Node.js', re: /\bnode(?:\.?js)?\b/gi, topic: 'node' },
  { label: 'Express', re: /\bexpress(?:\.?js)?\b/gi, topic: 'node' },
  { label: 'MongoDB', re: /\bmongo(?:db)?\b/gi, topic: 'node' },
  { label: 'REST APIs', re: /\brest(?:ful)?\b/gi, topic: 'node' },
  { label: 'Data structures & algorithms', re: /\bdata structures?\b|\balgorithms?\b|\bleetcode\b/gi, topic: 'dsa' },
  { label: 'System design', re: /\bsystem design\b|\bscalab(?:le|ility)\b|\bdistributed systems?\b/gi, topic: 'design' },

  { label: 'TypeScript', re: /\btypescript\b/gi, topic: null },
  { label: 'Next.js', re: /\bnext(?:\.?js)?\b(?=[^.]{0,40}(?:react|ssr|app router|framework))|\bnext\.js\b/gi, topic: null },
  { label: 'HTML / CSS', re: /\bhtml5?\b|\bcss3?\b|\bsass\b|\bscss\b/gi, topic: null },
  { label: 'Tailwind', re: /\btailwind(?:\s?css)?\b/gi, topic: null },
  { label: 'GraphQL', re: /\bgraphql\b/gi, topic: null },
  { label: 'SQL databases', re: /\b(?:sql|postgres(?:ql)?|mysql)\b/gi, topic: null },
  { label: 'Redis / caching', re: /\bredis\b|\bcaching\b/gi, topic: null },
  { label: 'Docker / Kubernetes', re: /\bdocker\b|\bkubernetes\b|\bk8s\b/gi, topic: null },
  { label: 'AWS / cloud', re: /\baws\b|\bazure\b|\bgcp\b|\bcloud\b/gi, topic: null },
  { label: 'CI/CD & Git', re: /\bci\/cd\b|\bjenkins\b|\bgithub actions\b|\bgit\b/gi, topic: null },
  { label: 'Testing', re: /\bjest\b|\bcypress\b|\bunit tests?\b|\bplaywright\b|\btesting library\b/gi, topic: null },
  { label: 'Angular / Vue', re: /\bangular\b|\bvue(?:\.?js)?\b/gi, topic: null },
  { label: 'Python / Java', re: /\bpython\b|\bjava\b(?!script)/gi, topic: null },
]

export function guessLevel(text) {
  const t = text || ''
  if (/\b(?:senior|sr\.?|lead|principal|staff|architect)\b/i.test(t)) return { level: 'Senior', why: 'the title says senior/lead' }
  if (/\b(?:junior|jr\.?|fresher|entry[- ]level|intern|trainee)\b/i.test(t)) return { level: 'Beginner', why: 'the title says junior/entry level' }
  const m = t.match(/(\d{1,2})\s*\+?\s*(?:-|to)?\s*(?:\d{1,2}\s*)?years?/i)
  if (m) {
    const y = parseInt(m[1], 10)
    const level = y >= 5 ? 'Senior' : y >= 2 ? 'Mid' : 'Beginner'
    return { level, why: `it asks for ${y}+ years` }
  }
  return { level: 'any', why: 'no level or years found' }
}