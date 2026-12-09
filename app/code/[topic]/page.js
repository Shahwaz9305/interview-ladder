import { notFound } from "next/navigation";
import items from "@/data/code.json";
import { topics } from "@/data/topics";
import { byLevel } from "@/lib/filter";
import LevelFilter from "@/components/LevelFilter";
import SectionTabs from "@/components/SectionTabs";
import CopyButton from "@/components/CopyButton";
import LevelBadge from "@/components/LevelBadge";
import DoneButton from "../../../components/DoneButton";

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export default async function CodePage({ params, searchParams }) {
  const { topic } = await params;
  const { level } = await searchParams;
  const info = topics.find((t) => t.slug === topic);
  if (!info) notFound();

  const list = byLevel(items, topic, level);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} code examples</h1>
      <SectionTabs topic={topic} current="code" />
      <LevelFilter basePath={`/code/${topic}`} current={level} />
      {list.length === 0 && <p>No examples here yet.</p>}
      {list.map((q, i) => (
        <article
          key={q.id}
          style={{ "--i": i }}
          className="card fade-up mb-4 p-4"
        >
          <div className="mb-1 flex items-center gap-2">
            <LevelBadge level={q.level} />
            <h2 className="font-semibold">{q.title}</h2>
          </div>
          <p className="mb-3 text-sm text-muted">{q.use}</p>
          <pre className="mb-3 overflow-x-auto rounded-lg border border-line bg-code p-3 text-sm">
            {q.code}
          </pre>
          <div className="flex flex-wrap gap-2">
          <CopyButton text={q.code} />
          <DoneButton id={`code:${q.id}`} />
        </div>
        </article>
      ))}
    </main>
  );
}
