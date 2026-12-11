'use client';
import { useMemo, useSyncExternalStore } from 'react';
import { send } from '@/lib/sync';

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

// used by SyncProvider
export function getLocalKeys() {
  return Object.keys(parse(read()));
}

export function mergeProgress(keys) {
  const current = parse(read());
  let changed = false;
  for (const k of keys) {
    if (!current[k]) { current[k] = true; changed = true; }
  }
  if (changed) write(current);
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => '{}');
  const done = useMemo(() => parse(raw), [raw]);

  function mark(id) {
    const current = parse(read());
    if (!current[id]) {
      write({ ...current, [id]: true });
      send({ action: 'mark', key: id });
    }
  }

  function toggle(id) {
    const next = { ...parse(read()) };
    if (next[id]) {
      delete next[id];
      send({ action: 'unmark', key: id });
    } else {
      next[id] = true;
      send({ action: 'mark', key: id });
    }
    write(next);
  }

  return { done, mark, toggle };
}