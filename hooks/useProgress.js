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

function write(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach(notify => notify());
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => '{}');
  const done = useMemo(() => parse(raw), [raw]);

  function mark(id) {
    const current = parse(read());
    if (!current[id]) write({ ...current, [id]: true });
  }

  function toggle(id) {
    const next = { ...parse(read()) };
    if (next[id]) delete next[id];
    else next[id] = true;
    write(next);
  }

  return { done, mark, toggle };
}