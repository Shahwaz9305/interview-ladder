import { notFound } from 'next/navigation';
import items from '@/data/quiz.json';
import { topics } from '@/data/topics';
import { byLevel } from '@/lib/filter';
import LevelFilter from '@/components/LevelFilter';
import SectionTabs from '@/components/SectionTabs';
import Quiz from '@/components/Quiz';

export function generateStaticParams() {
  return topics.map(t => ({ topic: t.slug }));
}

export default async function QuizPage({ params, searchParams }) {
  const { topic } = await params;
  const { level } = await searchParams;
  const info = topics.find(t => t.slug === topic);
  if (!info) notFound();

  const list = byLevel(items, topic, level);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} quiz</h1>
      <SectionTabs topic={topic} current="quiz" />
      <LevelFilter basePath={`/quiz/${topic}`} current={level} />
      {list.length === 0 ? (
        <p>No questions here yet.</p>
      ) : (
        <Quiz key={`${topic}-${level}`} items={list} />
      )}
    </main>
  );
}