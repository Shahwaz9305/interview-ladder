import Link from 'next/link';
import { topics } from '@/data/topics';

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="mb-2 text-3xl font-bold">Interview Ladder</h1>
      <p className="mb-6 opacity-80">
        Prepare for interviews from beginner to senior level.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {topics.map(t => (
          <Link
            key={t.slug}
            href={`/theory/${t.slug}`}
            className="rounded border p-4 hover:bg-white/10"
          >
            <h2 className="font-semibold">{t.name}</h2>
            <p className="text-sm opacity-70">Theory questions</p>
          </Link>
        ))}
      </div>
    </main>
  );
}