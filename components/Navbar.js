'use client';
const VERSION = 'v2' 
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { topics } from '@/data/topics';
import AuthButton from '@/components/AuthButton';

const PRACTICE = [
  ['/plan', 'Interview plan', 'plan'],
  ['/review', 'Review queue', 'review'],
  ['/mock', 'Mock interview', 'mock'],
  ['/stories', 'Behavioural stories', 'stories'],
  ['/jd', 'Job match', 'jd'],
  ['/weak', 'Weak areas', 'weak'],
  ['/saved', 'Saved questions', 'saved'],
  ['/coach', 'Answer coach', 'coach'],
  ['/playground', 'JS playground', 'playground'],
];

const pillClass = (active) =>
  `shrink-0 rounded-full px-3 py-1.5 text-sm transition ${
    active
      ? 'bg-accent/15 font-medium text-foreground ring-1 ring-accent/40'
      : 'text-muted hover:bg-foreground/5 hover:text-foreground'
  }`;

function Pill({ href, active, children }) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={pillClass(active)}>
      {children}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [section, topic] = pathname.split('/').slice(1);
  const [open, setOpen] = useState(false);
  const practiceActive = PRACTICE.some(([, , s]) => s === section);

  const accountLinks = (
    <>
      <Pill href="/dashboard" active={section === 'dashboard'}>Dashboard</Pill>
      <Pill href="/projects" active={section === 'projects'}>Projects</Pill>
      <Pill href="/applications" active={section === 'applications'}>Applications</Pill>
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
              {accountLinks}

              <div
                className="relative"
                onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
              >
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  onClick={() => setOpen((o) => !o)}
                  className={pillClass(practiceActive || open)}
                >
                  Practice <span aria-hidden className="text-xs">▾</span>
                </button>

                {open && (
                  <>
                    <button
                      type="button"
                      aria-label="Close menu"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-background p-1 shadow-xl"
                    >
                      {PRACTICE.map(([href, label, s]) => (
                        <Link
                          key={href}
                          href={href}
                          role="menuitem"
                          onClick={() => setOpen(false)}
                          className={`block rounded-lg px-3 py-2 text-sm transition ${
                            section === s
                              ? 'bg-accent/15 font-medium text-foreground'
                              : 'text-muted hover:bg-foreground/5 hover:text-foreground'
                          }`}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <span className="mx-2 h-5 w-px bg-line" aria-hidden />
            </div>
            <AuthButton />
          </div>
        </div>

        <nav
          aria-label="Main"
          className="-mx-1 flex items-center gap-1 overflow-x-auto whitespace-nowrap px-1 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]"
        >
          <Pill href="/path" active={section === 'path'}>Learning path</Pill>
          {topics.map((t) => (
            <Pill key={t.slug} href={`/theory/${t.slug}`} active={topic === t.slug}>
              {t.name}
            </Pill>
          ))}
          <Pill href="/design" active={section === 'design'}>System design</Pill>
          <Pill href="/search" active={section === 'search'}>Search</Pill>

          {/* phones: the account and practice links join this scrolling row */}
          <span className="flex items-center gap-1 sm:hidden">
            {accountLinks}
            {PRACTICE.map(([href, label, s]) => (
              <Pill key={href} href={href} active={section === s}>{label}</Pill>
            ))}
          </span>
        </nav>
      </div>
    </header>
  );
}