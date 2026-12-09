'use client';
import { useState } from 'react';

export default function CopyButton({ text }) {
  const [label, setLabel] = useState('Copy');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      setLabel('Copy failed');
    }
  }

  return (
    <button onClick={copy} className="rounded-md border border-line px-3 py-1 text-sm transition hover:border-accent hover:text-accent active:scale-95">
      {label}
    </button>
  );
}