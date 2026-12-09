import theory from '@/data/theory.json';
import code from '@/data/code.json';
import output from '@/data/output.json';
import quiz from '@/data/quiz.json';
import design from '@/data/design.json';
import SearchBox from '@/components/SearchBox';

export const metadata = { title: 'Search' };
const clip = text => text.slice(0, 400);
export default function SearchPage() {
  const index = [
    ...theory.map(q => ({
      id: `theory:${q.id}`,
      type: 'Theory',
      title: q.question,
      text: clip(`${q.answer} ${q.example || ''} ${q.code || ''}`),
      href: `/theory/${q.topic}?level=${q.level}`,
    })),
    ...code.map(q => ({
      id: `code:${q.id}`,
      type: 'Code',
      title: q.title,
      text: `${q.use} ${q.code}`,
      href: `/code/${q.topic}?level=${q.level}`,
    })),
    ...output.map(q => ({
      id: `output:${q.id}`,
      type: 'Output',
      title: `Output question: ${q.code.split('\n')[0]}`,
      text: `${q.code} ${q.why}`,
      href: `/output/${q.topic}?level=${q.level}`,
    })),
    ...quiz.map(q => ({
      id: `quiz:${q.id}`,
      type: 'Quiz',
      title: q.question,
      text: `${q.options.join(' ')} ${q.why}`,
      href: `/quiz/${q.topic}?level=${q.level}`,
    })),
    ...design.map(q => ({
      id: `design:${q.id}`,
      type: 'Design',
      title: q.title,
      text: `${q.requirements.join(' ')} ${q.decisions.join(' ')}`,
      href: `/design?level=${q.level}`,
    })),
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Search</h1>
      <SearchBox index={index} />
    </main>
  );
}