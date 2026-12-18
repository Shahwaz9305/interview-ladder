'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { topics } from '@/data/topics';
import AuthButton from '@/components/AuthButton';
import InstallButton from './InstallButton';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle'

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
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const barRef = useRef(null);
  const practiceActive = PRACTICE.some(([, , s]) => s === section);

  // Close the Practice menu when you press anywhere outside it, or press Escape.
  // (A full-screen "click catcher" cannot work here: the header's backdrop-blur
  // makes it cover only the header, not the page.)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Scroll effects: shadow once scrolled, hide when scrolling down / show when scrolling up,
  // and a thin progress line under the header.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      setScrolled(y > 8);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 120);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const accountLinks = (
    <>
      <Pill href="/dashboard" active={section === 'dashboard'}>Dashboard</Pill>
      <Pill href="/projects" active={section === 'projects'}>Projects</Pill>
      <Pill href="/applications" active={section === 'applications'}>Applications</Pill>
    </>
  );

  return (
    <header
      className={`sticky top-0 z-30 border-b border-line bg-background/80 backdrop-blur transition-[transform,box-shadow] duration-300 ${
        hidden && !open ? '-translate-y-full' : ''
      } ${scrolled ? 'shadow-lg shadow-black/20' : ''}`}
    >
      <div className="nav-enter mx-auto max-w-4xl px-4">
        <div className="flex items-center justify-between gap-3 pt-3">
          <Link href="/" aria-label="Interview Ladder home" className="group flex items-center gap-2">
            <Logo className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
            <span className="gradient-text text-lg font-bold">Interview Ladder</span>
          </Link>

          <div className="flex items-center gap-1">
            <div className="hidden items-center gap-1 sm:flex">
              {accountLinks}

              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  onClick={() => setOpen((o) => !o)}
                  className={pillClass(practiceActive || open)}
                >
                  Practice{' '}
                  <span aria-hidden className={`inline-block text-xs transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>▾</span>
                </button>

                {open && (
                  <div
                    role="menu"
                    className="nav-menu absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-background p-1 shadow-xl"
                  >
                    {PRACTICE.map(([href, label, s], i) => (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        style={{ '--i': i }}
                        className={`nav-item block rounded-lg px-3 py-2 text-sm transition ${
                          section === s
                            ? 'bg-accent/15 font-medium text-foreground'
                            : 'text-muted hover:bg-foreground/5 hover:text-foreground'
                        }`}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <InstallButton className={pillClass(false)} />

              <span className="mx-2 h-5 w-px bg-line" aria-hidden />
            </div>
            <ThemeToggle />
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
          <span className="sm:hidden"><InstallButton className={pillClass(false)} /></span>
        </nav>
      </div>

      {/* scroll progress line */}
      <div
        ref={barRef}
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-accent to-fuchsia-400"
        style={{ transform: 'scaleX(0)' }}
      />
    </header>
  );
}