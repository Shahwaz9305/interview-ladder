import { notFound } from 'next/navigation';
import questions from '@/data/theory.json';
import { topics, levels } from '@/data/topics';
import LevelFilter from '@/components/LevelFilter';

export function generateStaticParams() {
  return topics.map(t => ({ topic: t.slug }));
}

export default async function TheoryPage({ params, searchParams }) {
  const { topic } = await params;
  const { level } = await searchParams;

  const info = topics.find(t => t.slug === topic);
  if (!info) notFound();

  const list = questions.filter(
    q => q.topic === topic && (!levels.includes(level) || q.level === level)
  );

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">{info.name} theory</h1>
      <LevelFilter basePath={`/theory/${topic}`} current={level} />
      {list.length === 0 && <p>No questions here yet.</p>}
      {list.map(q => (
        <details key={q.id} className="mb-3 rounded border p-4">
          <summary className="cursor-pointer font-semibold">
            {q.question} ({q.level})
          </summary>
          <p className="mt-2">{q.answer}</p>
          <p className="mt-2 italic">Real life: {q.example}</p>
        </details>
      ))}
    </main>
  );
}