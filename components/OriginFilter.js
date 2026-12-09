import Link from 'next/link';
import { origins } from '@/lib/origins';
import { buildHref } from '@/lib/url';

export default function OriginFilter({ basePath, current, level }) {
  const options = [['All sources', undefined], ...origins.map(([value, label]) => [label, value])];
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">Source:</span>
      {options.map(([label, value]) => {
        const active = current === value;
        return (
          <Link
            key={label}
            href={buildHref(basePath, { level, origin: value })}
            className={`rounded-full border px-3 py-0.5 text-xs transition active:scale-95 ${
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