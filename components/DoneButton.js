'use client';
import { useProgress } from '@/hooks/useProgress';

export default function DoneButton({ id }) {
  const { done, toggle } = useProgress();
  const isDone = !!done[id];

  return (
    <button
      onClick={() => toggle(id)}
      aria-pressed={isDone}
      className={`rounded-md border px-3 py-1 text-sm transition active:scale-95 ${
        isDone ? 'border-accent bg-accent text-background' : 'border-line hover:border-accent'
      }`}
    >
      {isDone ? 'Completed ✓' : 'Mark as done'}
    </button>
  );
}