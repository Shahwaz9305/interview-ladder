import theory from '@/data/theory.json'
import code from '@/data/code.json'
import output from '@/data/output.json'
import quiz from '@/data/quiz.json'
import design from '@/data/design.json'
import JdAnalyzer from '@/components/JdAnalyzer'

export const metadata = { title: 'Job match' }

export default function JdPage() {
  const counts = { design: design.length }
  for (const list of [theory, code, output, quiz]) {
    for (const x of list) counts[x.topic] = (counts[x.topic] || 0) + 1
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">Job match</h1>
      <p className="mb-6 text-sm text-[color:var(--muted)]">
        Paste a job description to see which skills it asks for, what you can practise here, and what is missing.
        The text stays in your browser. It is not saved or sent anywhere.
      </p>
      <JdAnalyzer counts={counts} />
    </main>
  )
}