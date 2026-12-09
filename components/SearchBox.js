'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';

export default function SearchBox({ index }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return index
      .filter(item => {
        const haystack = `${item.title} ${item.text}`.toLowerCase();
        return words.every(word => haystack.includes(word));
      })
      .slice(0, 30);
  }, [query, index]);

  return (
    <>
      <label htmlFor="search" className="sr-only">Search questions</label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search, for example: closure, debounce, cache"
        autoFocus
        className="mb-5 w-full rounded-lg border border-line bg-card px-4 py-2 outline-none transition focus:border-accent"
      />

      {query && results.length === 0 && (
        <p className="text-muted">No results for &quot;{query}&quot;.</p>
      )}

      <div className="grid gap-3">
        {results.map((item, i) => (
          <Link
            key={item.id}
            href={item.href}
            style={{ '--i': i }}
            className="card fade-up block p-4"
          >
            <small className="font-semibold text-accent">{item.type}</small>
            <h2 className="font-semibold">{item.title}</h2>
          </Link>
        ))}
      </div>
    </>
  );
}