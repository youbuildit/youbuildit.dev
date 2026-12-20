import { useMemo, useSyncExternalStore } from 'react';

const CHANGE = 'done-sections';
// Holds this visit's marks when the browser refuses storage.
const memory = new Map<string, string>();

function read(key: string) {
  try {
    return memory.get(key) ?? localStorage.getItem(key) ?? '[]';
  } catch {
    return '[]';
  }
}

function subscribe(onChange: () => void) {
  const fromOtherTab = () => {
    memory.clear();
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener('storage', fromOtherTab);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener('storage', fromOtherTab);
  };
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter(id => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

// Marks are stored by heading id, not position, so they stay on their
// sections when a brief gains, loses or reorders others.
export function useDoneSections(slug: string) {
  const key = `youbuildit:done:${slug}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => '[]'
  );
  const done = useMemo(() => parse(raw), [raw]);
  const toggle = (id: string) => {
    const next = JSON.stringify(
      done.includes(id) ? done.filter(item => item !== id) : [...done, id]
    );
    memory.set(key, next);
    try {
      localStorage.setItem(key, next);
    } catch {}
    window.dispatchEvent(new Event(CHANGE));
  };
  return { done, toggle };
}
