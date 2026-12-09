import { notFound } from "next/navigation";
import questions from "@/data/theory.json";
import { topics, levels } from "@/data/topics";
import LevelFilter from "@/components/LevelFilter";
import SectionTabs from "../../../components/SectionTabs";
import LevelBadge from "@/components/LevelBadge";
import DoneButton from "../../../components/DoneButton";

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export default async function TheoryPage({ params, searchParams }) {
  const { topic } = await params;
  const { level } = await searchParams;

  const info = topics.find((t) => t.slug === topic);
  if (!info) notFound();

  const list = questions.filter(
    (q) => q.topic === topic && (!levels.includes(level) || q.level === level),
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} theory</h1>
      <LevelFilter basePath={`/theory/${topic}`} current={level} />
      <SectionTabs topic={topic} current="theory" />
      {list.length === 0 && <p>No questions here yet.</p>}
      {list.map((q, i) => (
        <details
          key={q.id}
          style={{ "--i": i }}
          className="card fade-up mb-3 p-4"
        >
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
            <LevelBadge level={q.level} />
            {q.question}
          </summary>
          <p className="mt-3">{q.answer}</p>
          <p className="mt-3 rounded-lg bg-code p-3 text-sm text-muted">
            Real life: {q.example}
          </p>
          <div className="mt-3">
          <DoneButton id={`theory:${q.id}`} />
        </div>
        </details>
      ))}
    </main>
  );
}
