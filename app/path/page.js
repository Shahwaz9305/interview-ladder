import plan from '@/data/path.json';
import theory from '@/data/theory.json';
import code from '@/data/code.json';
import output from '@/data/output.json';
import quiz from '@/data/quiz.json';
import { topics } from '@/data/topics';
import PathView from '@/components/PathView';

export const metadata = { title: 'Learning path | Interview Ladder' };

const data = { theory, code, output, quiz };
const names = { theory: 'Theory', code: 'Code', output: 'Output', quiz: 'Quiz' };

export default function PathPage() {
  const weeks = plan.map(week => ({
    ...week,
    steps: week.steps
      .map(s => {
        const items = data[s.section].filter(q => q.topic === s.topic && q.level === s.level);
        const topic = topics.find(t => t.slug === s.topic);
        return {
          label: `${names[s.section]} · ${s.level} · ${topic.name}`,
          href: `/${s.section}/${s.topic}?level=${s.level}`,
          ids: items.map(q => `${s.section}:${q.id}`),
        };
      })
      .filter(s => s.ids.length > 0),
  }));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">Learning path</h1>
      <p className="mb-6 text-muted">
        Follow the weeks in order. Revise the previous week before you start the next.
      </p>
      <PathView weeks={weeks} />
    </main>
  );
}