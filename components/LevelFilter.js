import Link from 'next/link';
import { levels } from '@/data/topics';

export default function LevelFilter({ basePath, current }) {
  const options = [['All', basePath], ...levels.map(l => [l, `${basePath}?level=${l}`])];
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {options.map(([label, href]) => {
        const active = (current || 'All') === label;
        return (
          <Link
            key={label}
            href={href}
            className={`rounded-full border px-4 py-1 text-sm transition active:scale-95 ${
              active
                ? 'border-accent bg-accent text-background'
                : 'border-line text-muted hover:border-accent hover:text-foreground'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}