import type React from 'react';
import Link from 'next/link';
import { topics } from '@/data/topics';
import theory from '@/data/theory.json';
import code from '@/data/code.json';
import output from '@/data/output.json';
import quiz from '@/data/quiz.json';
import asked from '@/data/asked.json';
import CountUp from '@/components/dash/CountUp';
import Reveal from '@/components/Reveal';

const count = (list: unknown, topic?: string) => {
  const a = list as { topic?: string }[];
  return topic ? a.filter((x) => x.topic === topic).length : a.length;
};
const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

const LEVELS = [
  { name: 'Beginner', text: 'Core concepts and clear definitions', pad: 'ml-0' },
  { name: 'Mid', text: 'Patterns, trade-offs and real code', pad: 'ml-6 sm:ml-10' },
  { name: 'Senior', text: 'Design, scale and leading the answer', pad: 'ml-12 sm:ml-20' },
];

const TOPIC_STYLE: Record<string, { tag: string; from: string; to: string }> = {
  javascript: { tag: 'JS', from: '#fde047', to: '#f59e0b' },
  react: { tag: 'Rx', from: '#67e8f9', to: '#3b82f6' },
  node: { tag: 'Nd', from: '#86efac', to: '#10b981' },
  dsa: { tag: 'DS', from: '#f9a8d4', to: '#a855f7' },
  nextjs: { tag: 'Nx', from: '#e5e7eb', to: '#6b7280' },
  sql: { tag: 'SQL', from: '#fdba74', to: '#ef4444' },
  typescript: { tag: 'TS', from: '#93c5fd', to: '#2563eb' },
};

const FEATURES = [
  { href: '/review', icon: '🔁', title: 'Spaced review', text: 'Questions come back right before you forget them.' },
  { href: '/mock', icon: '🎤', title: 'Mock interview', text: 'Timed rounds that feel like the real thing.' },
  { href: '/coach', icon: '🧠', title: 'Answer coach', text: 'Write your answer and get feedback on it.' },
  { href: '/playground', icon: '⚡', title: 'JS playground', text: 'Run code safely in your browser, no setup.' },
  { href: '/asked/javascript', icon: '🔥', title: 'Most asked', text: 'The questions that keep showing up, with sources.' },
  { href: '/cheatsheet/javascript', icon: '🖨️', title: 'Cheat sheets', text: 'One-page printable summaries for each topic.' },
  { href: '/jd', icon: '🎯', title: 'Job match', text: 'Paste a job description and see what to study.' },
  { href: '/plan', icon: '📅', title: 'Interview plan', text: 'A day-by-day plan up to your interview date.' },
];

export default function Home() {
  const totalQuestions = count(theory) + count(output) + count(quiz);

  return (
    <main className="relative overflow-hidden">
      {/* ---------- hero ---------- */}
      <section className="relative mx-auto max-w-5xl px-4 pb-16 pt-14 sm:pt-20">
        <div className="blob -left-24 -top-16 h-72 w-72 bg-accent" aria-hidden />
        <div className="blob blob-b -right-20 top-24 h-64 w-64" aria-hidden />
        <div className="blob blob-c bottom-0 left-1/3 h-56 w-56" aria-hidden />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card/60 px-3 py-1 text-xs text-muted backdrop-blur" style={at(0)}>
              <span className="ping-dot" aria-hidden />
              Free · Beginner to senior · Works offline
            </div>

            <h1 className="fade-up text-5xl font-bold leading-[1.08] sm:text-6xl" style={at(1)}>
              <span className="hero-title">Climb from beginner to senior.</span>
            </h1>

            <p className="fade-up mt-5 max-w-xl text-lg text-muted" style={at(2)}>
              Theory with real-life examples, code you can copy, and output questions
              for your next interview.
            </p>

            <div className="fade-up mt-8 flex flex-wrap items-center gap-3" style={at(3)}>
              <Link
                href="/theory/javascript"
                className="btn-shine inline-block rounded-full bg-accent px-7 py-3 font-semibold text-background shadow-lg shadow-accent/30 transition hover:scale-105 active:scale-95"
              >
                Start learning
              </Link>
              <Link
                href="/mock"
                className="inline-block rounded-full border border-line px-6 py-3 font-medium transition hover:border-accent hover:bg-accent/10"
              >
                Try a mock interview →
              </Link>
            </div>
          </div>

          {/* the "ladder": each level lights up in turn */}
          <div className="fade-up relative" style={at(2)} aria-label="Three levels: beginner, mid, senior">
            <div className="space-y-3">
              {[...LEVELS].reverse().map((l, ri) => {
                const i = LEVELS.length - 1 - ri;
                return (
                  <div key={l.name} className={l.pad}>
                    <div className="stair-step card flex items-center gap-3 p-4" style={at(i)}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/15 text-sm font-bold text-accent">{i + 1}</span>
                      <div className="min-w-0">
                        <div className="font-semibold">{l.name}</div>
                        <div className="text-xs text-muted">{l.text}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- numbers ---------- */}
      <section className="mx-auto max-w-5xl px-4">
        <Reveal>
          <div className="card grid grid-cols-2 gap-6 p-6 text-center sm:grid-cols-4">
            {[
              [totalQuestions, '+', 'questions'],
              [count(code), '+', 'code examples'],
              [count(asked.items), '', 'most-asked, with sources'],
              [topics.length, '', 'topics'],
            ].map(([n, suffix, label]) => (
              <div key={String(label)}>
                <div className="gradient-text text-4xl font-bold">
                  <CountUp value={n as number} suffix={suffix as string} />
                </div>
                <div className="mt-1 text-xs uppercase tracking-wide text-muted">{label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- topics ---------- */}
      <section className="mx-auto max-w-5xl px-4 pt-16">
        <Reveal>
          <h2 className="text-3xl font-bold">Pick a topic</h2>
          <p className="mt-1 text-muted">Every topic has theory, code, output questions, a quiz and quick revision.</p>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {topics.map((t, i) => {
            const s = TOPIC_STYLE[t.slug] ?? { tag: t.name.slice(0, 2), from: '#a5b4fc', to: '#6366f1' };
            return (
              <Reveal key={t.slug} delay={(i % 2) * 90}>
                <Link href={`/theory/${t.slug}`} className="card topic-card group block h-full p-5">
                  <div className="flex items-start gap-4">
                    <span
                      className="topic-tile grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-base font-extrabold text-black/80"
                      style={{ backgroundImage: `linear-gradient(135deg, ${s.from}, ${s.to})` }}
                    >
                      {s.tag}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold">{t.name}</h3>
                      <p className="text-sm text-muted">Theory, code and output questions</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
                    <span className="chip">{count(theory, t.slug)} theory</span>
                    <span className="chip">{count(code, t.slug)} code</span>
                    <span className="chip">{count(output, t.slug)} output</span>
                    <span className="chip">{count(quiz, t.slug)} quiz</span>
                  </div>
                  <span className="mt-4 inline-block text-accent transition-transform duration-300 group-hover:translate-x-1.5">
                    Open →
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ---------- features ---------- */}
      <section className="mx-auto max-w-5xl px-4 pt-20">
        <Reveal>
          <h2 className="text-3xl font-bold">Everything you need to get the offer</h2>
          <p className="mt-1 text-muted">Beyond reading: practise, get feedback and plan your last weeks.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Reveal key={f.href} delay={(i % 4) * 70}>
              <Link href={f.href} className="card feature-card group block h-full p-5">
                <span className="feature-icon grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-xl" aria-hidden>{f.icon}</span>
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.text}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- call to action ---------- */}
      <section className="mx-auto max-w-5xl px-4 py-20">
        <Reveal>
          <div className="cta-band relative overflow-hidden rounded-3xl border border-line p-10 text-center">
            <h2 className="text-3xl font-bold">Ready for the first rung?</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">Start with JavaScript fundamentals today and let spaced review do the remembering.</p>
            <Link
              href="/theory/javascript"
              className="btn-shine mt-6 inline-block rounded-full bg-accent px-8 py-3 font-semibold text-background shadow-lg shadow-accent/30 transition hover:scale-105 active:scale-95"
            >
              Start learning
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}