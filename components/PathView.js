'use client';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';

export default function PathView({ weeks }) {
  const { done } = useProgress();

  return (
    <div className="grid gap-4">
      {weeks.map((w, i) => {
        const all = w.steps.flatMap(s => s.ids);
        const count = all.filter(id => done[id]).length;
        const percent = all.length ? Math.round((count / all.length) * 100) : 0;

        return (
          <article key={w.week} style={{ '--i': i }} className="card fade-up p-5">
            <small className="text-muted">{w.week} · {count} of {all.length} done</small>
            <h2 className="text-lg font-semibold">{w.title}</h2>
            <p className="text-muted">Goal: {w.goal}</p>
            <div className="my-3 h-2 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {w.steps.map(s => {
                const complete = s.ids.every(id => done[id]);
                return (
                  <Link
                    key={s.href}
                    href={s.href}
                    className={`rounded-full border px-3 py-1 text-sm transition hover:border-accent ${
                      complete ? 'border-accent text-accent' : 'border-line text-muted'
                    }`}
                  >
                    {s.label}{complete && ' ✓'}
                  </Link>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  );
}