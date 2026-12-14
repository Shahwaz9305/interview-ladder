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

  const userLinks = (
    <>
      <Pill href="/dashboard" active={section === 'dashboard'}>Dashboard</Pill>
      <Pill href="/projects" active={section === 'projects'}>Projects</Pill>
      <Pill href="/saved" active={section === 'saved'}>Saved</Pill>
      <Pill href="/review" active={section === 'review'}>Review</Pill>
    </>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-4xl px-4">
        <div className="flex items-center justify-between gap-3 pt-3">
          <Link href="/" className="gradient-text text-lg font-bold">
            Interview Ladder
          </Link>
          <div className="flex items-center gap-1">
            <div className="hidden items-center gap-1 sm:flex">
              {userLinks}
              <span className="mx-2 h-5 w-px bg-line" aria-hidden />
            </div>
            <AuthButton />
          </div>
        </div>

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
          <Pill href="/mock" active={section === 'mock'}>Mock interview</Pill>
          <Pill href="/jd" active={section === 'jd'}>Job match</Pill>
          <Pill href="/stories" active={section === 'stories'}>Behavioural</Pill>
          <Pill href="/search" active={section === 'search'}>Search</Pill>
          <span className="flex items-center gap-1 sm:hidden">{userLinks}</span>
        </nav>
      </div>
    </header>
  );
}