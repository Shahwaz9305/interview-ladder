'use client';
import { useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import LevelBadge from '@/components/LevelBadge';

export default function Quiz({ items }) {
  const { done, mark } = useProgress();
  const [picks, setPicks] = useState({});

  const answered = items.filter(q => picks[q.id] !== undefined);
  const correct = answered.filter(q => picks[q.id] === q.correct).length;
  const mastered = items.filter(q => done[`quiz:${q.id}`]).length;

  function choose(q, index) {
    if (picks[q.id] !== undefined) return;
    setPicks(p => ({ ...p, [q.id]: index }));
    if (index === q.correct) mark(`quiz:${q.id}`);
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted">
          Score: {correct} of {answered.length} answered · Mastered: {mastered} of {items.length}
        </p>
        <button
          onClick={() => setPicks({})}
          className="rounded-md border border-line px-3 py-1 text-sm transition hover:border-accent active:scale-95"
        >
          Retake
        </button>
      </div>

      {items.map((q, i) => {
        const chosen = picks[q.id];
        const shown = chosen !== undefined;
        return (
          <article key={q.id} style={{ '--i': i }} className="card fade-up mb-4 p-4">
            <div className="mb-3 flex items-center gap-2">
              <LevelBadge level={q.level} />
              <h2 className="font-semibold">{q.question}</h2>
              {done[`quiz:${q.id}`] && <span className="ml-auto text-sm text-accent">Mastered ✓</span>}
            </div>

            <div className="grid gap-2">
              {q.options.map((option, index) => {
                let style = 'border-line hover:border-accent';
                if (shown && index === q.correct) {
                  style = 'border-emerald-500 text-emerald-600 dark:text-emerald-400';
                } else if (shown && index === chosen) {
                  style = 'border-rose-500 text-rose-600 dark:text-rose-400';
                }
                return (
                  <button
                    key={option}
                    disabled={shown}
                    onClick={() => choose(q, index)}
                    className={`rounded-lg border px-4 py-2 text-left transition ${style}`}
                  >
                    {option}
                    {shown && index === q.correct && ' ✓'}
                    {shown && index === chosen && index !== q.correct && ' ✗'}
                  </button>
                );
              })}
            </div>

            {shown && <p className="mt-3 text-sm text-muted">{q.why}</p>}
          </article>
        );
      })}
    </>
  );
}