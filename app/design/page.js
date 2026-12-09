import items from '@/data/design.json';
import { levels } from '@/data/topics';
import LevelFilter from '@/components/LevelFilter';
import LevelBadge from '@/components/LevelBadge';

export const metadata = { title: 'System design | Interview Ladder' };

export default async function DesignPage({ searchParams }) {
  const { level } = await searchParams;
  const list = items.filter(q => !levels.includes(level) || q.level === level);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">System design</h1>
      <p className="mb-5 text-muted">
        Open a design to see its request flow, data model and key decisions.
      </p>
      <LevelFilter basePath="/design" current={level} />
      {list.length === 0 && <p>No designs here yet.</p>}

      {list.map((q, i) => (
        <details key={q.id} style={{ '--i': i }} className="card fade-up mb-4 p-4">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
            <LevelBadge level={q.level} />
            {q.title}
          </summary>

          <h3 className="mt-4 font-semibold">Requirements</h3>
          <ul className="list-disc pl-5 text-muted">
            {q.requirements.map(r => <li key={r}>{r}</li>)}
          </ul>

          <h3 className="mt-4 font-semibold">Request flow</h3>
          <ol className="mt-2 flex flex-wrap items-center gap-2">
            {q.flow.map((step, idx) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-lg border border-accent px-3 py-1 text-sm">{step}</span>
                {idx < q.flow.length - 1 && <span className="text-accent">→</span>}
              </li>
            ))}
          </ol>

          <h3 className="mt-4 font-semibold">Data model</h3>
          <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-line bg-code p-3 text-sm">
            {q.model}
          </pre>

          <h3 className="mt-4 font-semibold">Key decisions</h3>
          <ul className="list-disc pl-5">
            {q.decisions.map(d => <li key={d}>{d}</li>)}
          </ul>
        </details>
      ))}
    </main>
  );
}