import Link from 'next/link';

const sections = [
  ['theory', 'Theory'],
  ['code', 'Code examples'],
  ['output', 'Output questions'],
  ['quiz', 'Quiz'],
  ['revise', 'Quick revise'],
];

export default function SectionTabs({ topic, current }) {
  return (
    <div className="mb-5 flex flex-wrap gap-5 border-b border-line">
      {sections.map(([key, label]) => (
        <Link
          key={key}
          href={`/${key}/${topic}`}
          className={`-mb-px border-b-2 pb-2 text-sm transition ${
            key === current
              ? 'border-accent font-semibold text-foreground'
              : 'border-transparent text-muted hover:text-foreground'
          }`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}