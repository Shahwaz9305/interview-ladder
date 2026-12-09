import Link from 'next/link';
import { topics } from '@/data/topics';

export default function Home() {
  return (
    <main className="relative mx-auto max-w-4xl overflow-hidden px-4 py-16">
      <div className="glow -left-20 -top-10" />
      <h1 className="fade-up gradient-text text-5xl font-bold leading-tight">
        Climb from beginner to senior.
      </h1>
      <p className="fade-up mt-4 max-w-xl text-lg text-muted" style={{ '--i': 1 } as React.CSSProperties}>
        Theory with real-life examples, code you can copy, and output questions
        for your next interview.
      </p>
      <Link
        href="/theory/javascript"
        className="fade-up mt-6 inline-block rounded-full bg-accent px-6 py-2 font-semibold text-background transition hover:scale-105 active:scale-95"
        style={{ '--i': 2 } as React.CSSProperties}
      >
        Start learning
      </Link>

      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {topics.map((t, i) => (
          <Link
            key={t.slug}
            href={`/theory/${t.slug}`}
            className="card fade-up group p-5"
            style={{ '--i': i + 3 } as React.CSSProperties}
          >
            <h2 className="text-lg font-semibold">{t.name}</h2>
            <p className="text-sm text-muted">Theory, code and output questions</p>
            <span className="mt-3 inline-block text-accent transition-transform group-hover:translate-x-1">
              Open →
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}