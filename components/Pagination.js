import Link from 'next/link';
import { buildHref } from '@/lib/url';

// 1 … 4 5 6 … 20: first, last and the pages around the current one
function pageNumbers(page, pages) {
  const wanted = new Set([1, pages, page - 1, page, page + 1]);
  const sorted = [...wanted].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) result.push('…');
    result.push(n);
  });
  return result;
}

const base = 'rounded-md border px-3 py-1 text-sm transition';

export default function Pagination({ basePath, level, origin, page, pages }) {
  if (pages <= 1) return null;
  const link = n => buildHref(basePath, { level, origin, page: n });

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={link(page - 1)} className={`${base} border-line hover:border-accent`}>
          ← Previous
        </Link>
      )}

      {pageNumbers(page, pages).map((n, i) =>
        n === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-muted">…</span>
        ) : (
          <Link
            key={n}
            href={link(n)}
            aria-current={n === page ? 'page' : undefined}
            className={`${base} ${
              n === page ? 'border-accent bg-accent text-background' : 'border-line hover:border-accent'
            }`}
          >
            {n}
          </Link>
        )
      )}

      {page < pages && (
        <Link href={link(page + 1)} className={`${base} border-line hover:border-accent`}>
          Next →
        </Link>
      )}
    </nav>
  );
}