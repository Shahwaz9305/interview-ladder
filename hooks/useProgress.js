'use client';
import { useMemo, useSyncExternalStore } from 'react';

const KEY = 'interview-ladder-progress';
const listeners = new Set();

function subscribe(callback) {
  listeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function read() {
  try {
    return localStorage.getItem(KEY) || '{}';
  } catch {
    return '{}';
  }
}

function parse(raw) {
  try {
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => '{}');
  const done = useMemo(() => parse(raw), [raw]);

  function mark(id) {
    const current = parse(read());
    if (current[id]) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...current, [id]: true }));
    } catch {}
    listeners.forEach(notify => notify());
  }

  return { done, mark };
}