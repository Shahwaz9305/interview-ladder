import Link from 'next/link';
import { topics } from '@/data/topics';

export default function Navbar() {
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-2xl flex-wrap items-center gap-4 p-4">
        <Link href="/" className="font-bold">Interview Ladder</Link>
        {topics.map(t => (
          <Link key={t.slug} href={`/theory/${t.slug}`} className="hover:underline">
            {t.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}