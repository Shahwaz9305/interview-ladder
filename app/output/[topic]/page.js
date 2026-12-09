import { notFound } from "next/navigation";
import items from "@/data/output.json";
import { topics } from "@/data/topics";
import { byLevel } from "@/lib/filter";
import LevelFilter from "@/components/LevelFilter";
import SectionTabs from "@/components/SectionTabs";
import LevelBadge from "@/components/LevelBadge";
import DoneButton from "../../../components/DoneButton";

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export default async function OutputPage({ params, searchParams }) {
  const { topic } = await params;
  const { level } = await searchParams;
  const info = topics.find((t) => t.slug === topic);
  if (!info) notFound();

  const list = byLevel(items, topic, level);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} output questions</h1>
      <SectionTabs topic={topic} current="output" />
      <LevelFilter basePath={`/output/${topic}`} current={level} />
      {list.length === 0 && <p>No questions here yet.</p>}
      {list.map((q, i) => (
        <article
          key={q.id}
          style={{ "--i": i }}
          className="card fade-up mb-4 p-4"
        >
          <div className="mb-2 flex items-center gap-2">
            <LevelBadge level={q.level} />
            <h2 className="font-semibold">What is the output?</h2>
          </div>
          <pre className="mb-3 overflow-x-auto rounded-lg border border-line bg-code p-3 text-sm">
            {q.code}
          </pre>
          <details>
            <summary className="cursor-pointer font-semibold text-accent">
              Show output
            </summary>
            <pre className="my-3 rounded-lg border border-line bg-code p-3 text-sm">
              {q.answer}
            </pre>
            <p className="text-muted">{q.why}</p>
              <div className="mt-3">
              <DoneButton id={`output:${q.id}`} />
            </div>
          </details>
        </article>
      ))}
    </main>
  );
}
