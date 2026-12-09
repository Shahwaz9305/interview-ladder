import Link from 'next/link';
import { levels } from '@/data/topics';
import { buildHref } from '@/lib/url';

export default function LevelFilter({ basePath, current, origin }) {
  const options = [['All', undefined], ...levels.map(l => [l, l])];
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {options.map(([label, value]) => {
        const active = current === value;
        return (
          <Link
            key={label}
            href={buildHref(basePath, { level: value, origin })}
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