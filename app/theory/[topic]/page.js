import { notFound } from 'next/navigation';
import questions from '@/data/theory.json';

export function generateStaticParams() {
  return [...new Set(questions.map(q => q.topic))].map(topic => ({ topic }));
}

export default async function TheoryPage({ params }) {
  const { topic } = await params;
  const list = questions.filter(q => q.topic === topic);
  if (!list.length) notFound();

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold capitalize">{topic} theory</h1>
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