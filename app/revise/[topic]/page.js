import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import revise from '@/data/revise.json';
import theory from '@/data/theory.json';
import { topics } from '@/data/topics';
import { origins } from '@/lib/origins';
import { byOrigin } from '@/lib/filter';
import { paginate } from '@/lib/paginate';
import { topicMeta } from '@/lib/seo';
import SectionTabs from '@/components/SectionTabs';
import OriginFilter from '@/components/OriginFilter';
import OriginBadge from '@/components/OriginBadge';
import Pagination from '@/components/Pagination';
import Link from 'next/link'

export const generateMetadata = ({ params }) => topicMeta(params, 'quick revise');

export async function generateMetadata({ params }) {
  return topicMeta(await params, 'quick revise')
}

export default async function RevisePage({ params, searchParams }) {
  const { topic } = await params;
  const { origin, page: pageParam } = await searchParams;
  const info = topics.find(t => t.slug === topic);
  if (!info) notFound();

  const validOrigin = origins.some(([value]) => value === origin) ? origin : undefined;
  const points = revise[topic] || [];
  const filtered = byOrigin(theory.filter(q => q.topic === topic), validOrigin);
  const { items: questions, page, pages, total } = paginate(filtered, pageParam);
  const basePath = `/revise/${topic}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} quick revise</h1>
      <SectionTabs topic={topic} current="revise" />
      <Link href={`/flashcards/${topic}`} className="mb-4 inline-block rounded-full border border-[color:var(--line)] px-3 py-1 text-sm hover:border-[color:var(--accent)]">
        Study as flashcards →
      </Link>

      <Link href={`/cheatsheet/${topic}`} className="mb-4 ml-2 inline-block rounded-full border border-[color:var(--line)] px-3 py-1 text-sm hover:border-[color:var(--accent)]">
        Printable cheat sheet →
      </Link>
      <Link href={`/asked/${topic}`} className="mb-4 ml-2 inline-block rounded-full border border-[color:var(--line)] px-3 py-1 text-sm hover:border-[color:var(--accent)]">
        Most asked questions →
      </Link>

      {points.length > 0 && (
        <section className="card mb-6 p-5">
          <h2 className="mb-2 font-semibold">In one minute</h2>
          <ul className="list-disc space-y-1 pl-5">
            {points.map(p => <li key={p}>{p}</li>)}
          </ul>
        </section>
      )}

      <h2 className="font-semibold">Test yourself</h2>
      <p className="mb-3 text-sm text-muted">Say the answer aloud, then open it.</p>
      <OriginFilter basePath={basePath} current={validOrigin} />
      <p className="mb-3 text-sm text-muted">
        {total} questions · page {page} of {pages}
      </p>

      {questions.map(q => (
        <details key={q.id} id={`q-${q.id}`} data-qkey={`revise:${q.id}`} data-qtitle={q.question}>
          <summary className="flex cursor-pointer flex-wrap items-center gap-2">
            <OriginBadge origin={q.origin} />
            {q.question}
          </summary>
          {q.format === 'markdown' ? (
            <div className="md mt-2 text-muted">
              <ReactMarkdown>{q.answer}</ReactMarkdown>
            </div>
          ) : (
            <p className="mt-2 text-muted">{q.answer}</p>
          )}
        </details>
      ))}

      <Pagination basePath={basePath} origin={validOrigin} page={page} pages={pages} />
    </main>
  );
}