'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { topics } from '@/data/topics';
import AuthButton from '@/components/AuthButton';

function Pill({ href, active, children }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm transition ${
        active
          ? 'bg-accent/15 font-medium text-foreground ring-1 ring-accent/40'
          : 'text-muted hover:bg-foreground/5 hover:text-foreground'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [section, topic] = pathname.split('/').slice(1);

  const dashboard = (
    <Pill href="/dashboard" active={section === 'dashboard'}>Dashboard</Pill>
  );
  const projects = (
    <Pill href="/projects" active={section === 'projects'}>Projects</Pill>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-4xl px-4">
        {/* top row: brand left, account right */}
        <div className="flex items-center justify-between gap-3 pt-3">
          <Link href="/" className="gradient-text text-lg font-bold">
            Interview Ladder
          </Link>
          <div className="flex items-center gap-1">
            <div className="hidden items-center gap-1 sm:flex">
              {dashboard}
              {projects}
              <span className="mx-2 h-5 w-px bg-line" aria-hidden />
            </div>
            <AuthButton />
          </div>
        </div>

        {/* second row: content navigation */}
        <nav
          aria-label="Main"
          className="-mx-1 flex items-center gap-1 overflow-x-auto whitespace-nowrap px-1 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Pill href="/path" active={section === 'path'}>Learning path</Pill>
          {topics.map((t) => (
            <Pill key={t.slug} href={`/theory/${t.slug}`} active={topic === t.slug}>
              {t.name}
            </Pill>
          ))}
          <Pill href="/design" active={section === 'design'}>System design</Pill>
          <Pill href="/search" active={section === 'search'}>Search</Pill>
          <span className="flex items-center gap-1 sm:hidden">
            {dashboard}
            {projects}
          </span>
        </nav>
      </div>
    </header>
  );
}