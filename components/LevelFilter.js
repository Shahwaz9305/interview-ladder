import Link from 'next/link';
import { levels } from '@/data/topics';

export default function LevelFilter({ basePath, current }) {
  const options = [['All', basePath], ...levels.map(l => [l, `${basePath}?level=${l}`])];
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {options.map(([label, href]) => {
        const active = (current || 'All') === label;
        return (
          <Link
            key={label}
            href={href}
            className={`rounded border px-3 py-1 ${active ? 'bg-black text-white' : ''}`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}