export default function Loading() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-4 h-8 w-48 animate-pulse rounded bg-line" />
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="mb-3 h-16 animate-pulse rounded-2xl bg-line" />
      ))}
    </main>
  );
}