import { notFound } from 'next/navigation';
import revise from '@/data/revise.json';
import theory from '@/data/theory.json';
import { topics } from '@/data/topics';
import SectionTabs from '@/components/SectionTabs';

export function generateStaticParams() {
  return topics.map(t => ({ topic: t.slug }));
}

export default async function RevisePage({ params }) {
  const { topic } = await params;
  const info = topics.find(t => t.slug === topic);
  if (!info) notFound();

  const points = revise[topic] || [];
  const questions = theory.filter(q => q.topic === topic);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} quick revise</h1>
      <SectionTabs topic={topic} current="revise" />

      <section className="card mb-6 p-5">
        <h2 className="mb-2 font-semibold">In one minute</h2>
        <ul className="list-disc space-y-1 pl-5">
          {points.map(p => <li key={p}>{p}</li>)}
        </ul>
      </section>

      <h2 className="font-semibold">Test yourself</h2>
      <p className="mb-3 text-sm text-muted">Say the answer aloud, then open it.</p>
      {questions.map(q => (
        <details key={q.id} className="card mb-2 p-3">
          <summary className="cursor-pointer">{q.question}</summary>
          <p className="mt-2 text-muted">{q.answer}</p>
        </details>
      ))}
    </main>
  );
}