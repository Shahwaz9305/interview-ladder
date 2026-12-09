import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import questions from '@/data/theory.json';
import { topics, levels } from '@/data/topics';
import { origins } from '@/lib/origins';
import { byLevel, byOrigin } from '@/lib/filter';
import { paginate } from '@/lib/paginate';
import { topicMeta } from '@/lib/seo';
import LevelFilter from '@/components/LevelFilter';
import OriginFilter from '@/components/OriginFilter';
import Pagination from '@/components/Pagination';
import SectionTabs from '@/components/SectionTabs';
import LevelBadge from '@/components/LevelBadge';
import OriginBadge from '@/components/OriginBadge';
import CopyButton from '@/components/CopyButton';
import DoneButton from '@/components/DoneButton';

export const generateMetadata = ({ params }) => topicMeta(params, 'interview questions');

export function generateStaticParams() {
  return topics.map(t => ({ topic: t.slug }));
}

export default async function TheoryPage({ params, searchParams }) {
  const { topic } = await params;
  const { level, origin, page: pageParam } = await searchParams;
  const info = topics.find(t => t.slug === topic);
  if (!info) notFound();

  const validLevel = levels.includes(level) ? level : undefined;
  const validOrigin = origins.some(([value]) => value === origin) ? origin : undefined;
  const filtered = byOrigin(byLevel(questions, topic, validLevel), validOrigin);
  const { items: list, page, pages, total } = paginate(filtered, pageParam);
  const basePath = `/theory/${topic}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">{info.name} theory</h1>
      <SectionTabs topic={topic} current="theory" />
      <LevelFilter basePath={basePath} current={validLevel} origin={validOrigin} />
      <OriginFilter basePath={basePath} current={validOrigin} level={validLevel} />
      <p className="mb-3 text-sm text-muted">
        {total} questions · page {page} of {pages}
      </p>
      {list.length === 0 && <p>No questions here yet.</p>}

      {list.map((q, i) => (
        <details key={q.id} style={{ '--i': Math.min(i, 10) }} className="card fade-up mb-3 p-4">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
            {q.level && <LevelBadge level={q.level} />}
            <OriginBadge origin={q.origin} />
            {q.question}
          </summary>

          {q.format === 'markdown' ? (
            <div className="md mt-3">
              <ReactMarkdown>{q.answer}</ReactMarkdown>
            </div>
          ) : (
            <p className="mt-3">{q.answer}</p>
          )}

          {q.code && (
            <div className="mt-3">
              <pre className="mb-2 overflow-x-auto rounded-lg border border-line bg-code p-3 text-sm">{q.code}</pre>
              <CopyButton text={q.code} />
            </div>
          )}

          {q.example && (
            <p className="mt-3 rounded-lg bg-code p-3 text-sm text-muted">
              Real life: {q.example}
            </p>
          )}

          {q.source && (
            <p className="mt-3 text-xs text-muted">
              Source:{' '}
              <a href={q.sourceUrl} className="underline" target="_blank" rel="noreferrer">
                {q.source}
              </a>{' '}
              ({q.license})
            </p>
          )}

          <div className="mt-3">
            <DoneButton id={`theory:${q.id}`} />
          </div>
        </details>
      ))}

      <Pagination basePath={basePath} level={validLevel} origin={validOrigin} page={page} pages={pages} />
    </main>
  );
}