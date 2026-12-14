'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { SKILLS, guessLevel } from '@/lib/skills'

const TOPIC_LABEL = { javascript: 'JavaScript', react: 'React', node: 'Node & MongoDB', dsa: 'DSA', design: 'System design' }
const link = 'rounded-full border border-[color:var(--line)] px-3 py-1 text-xs transition hover:border-[color:var(--accent)]'

export default function JdAnalyzer({ counts }) {
  const [text, setText] = useState('')
  const [analyzed, setAnalyzed] = useState('')

  const found = useMemo(() => {
    if (!analyzed) return []
    return SKILLS
      .map((s) => ({ label: s.label, topic: s.topic, n: (analyzed.match(s.re) || []).length }))
      .filter((s) => s.n > 0)
      .sort((a, b) => b.n - a.n)
  }, [analyzed])

  const level = useMemo(() => guessLevel(analyzed), [analyzed])

  // add up mentions per covered topic
  const topics = useMemo(() => {
    const by = {}
    for (const s of found) if (s.topic && counts[s.topic]) by[s.topic] = (by[s.topic] || 0) + s.n
    return Object.entries(by).sort((a, b) => b[1] - a[1])
  }, [found, counts])

  const gaps = found.filter((s) => !s.topic || !counts[s.topic])

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        maxLength={20000}
        placeholder="Paste the job description here. Use public postings only, not confidential material."
        className="w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm"
      />
      <div className="mt-3 flex gap-3">
        <button
          type="button"
          onClick={() => setAnalyzed(text)}
          disabled={!text.trim()}
          className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Analyze
        </button>
        {analyzed && (
          <button type="button" onClick={() => { setText(''); setAnalyzed('') }}
            className="rounded-lg border border-[color:var(--line)] px-4 py-2 text-sm">
            Clear
          </button>
        )}
      </div>

      {analyzed && found.length === 0 && (
        <p className="mt-6 text-sm text-[color:var(--muted)]">
          No known skills found. Try pasting the full description, including the requirements section.
        </p>
      )}

      {found.length > 0 && (
        <div className="mt-8 space-y-6">
          <div className="card p-4 text-sm">
            <strong>Suggested level: {level.level === 'any' ? 'not clear' : level.level}</strong>
            <span className="text-[color:var(--muted)]"> ({level.why})</span>
          </div>

          <section>
            <h2 className="mb-3 font-semibold">Practise first (by mentions)</h2>
            <div className="space-y-3">
              {topics.map(([t, n]) => (
                <div key={t} className="card p-4">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="font-medium">{TOPIC_LABEL[t] || t}</span>
                    <span className="text-xs text-[color:var(--muted)]">{n} mentions · {counts[t]} items in your bank</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {t === 'design' ? (
                      <Link href="/design" className={link}>Open system design</Link>
                    ) : (
                      <>
                        <Link href={`/mock/run?${new URLSearchParams({ topic: t, level: level.level, count: '10', minutes: '2' })}`} className={link}>Start a mock interview</Link>
                        <Link href={`/theory/${t}`} className={link}>Theory</Link>
                        <Link href={`/quiz/${t}`} className={link}>Quiz</Link>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {topics.length === 0 && (
                <p className="text-sm text-[color:var(--muted)]">None of the skills in this description are covered by your question bank yet.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-1 font-semibold">Skills mentioned</h2>
            <div className="flex flex-wrap gap-2">
              {found.map((s) => (
                <span key={s.label} className="rounded-full border border-[color:var(--line)] px-3 py-1 text-xs">
                  {s.label} <span className="text-[color:var(--muted)]">×{s.n}</span>
                </span>
              ))}
            </div>
          </section>

          {gaps.length > 0 && (
            <section className="card p-4">
              <h2 className="mb-2 font-semibold">Not covered yet</h2>
              <p className="mb-2 text-sm text-[color:var(--muted)]">
                The description asks for these, but your site has no questions for them.
              </p>
              <ul className="list-disc pl-5 text-sm">
                {gaps.map((g) => <li key={g.label}>{g.label} <span className="text-[color:var(--muted)]">(mentioned {g.n}×)</span></li>)}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}