import { useMemo, useSyncExternalStore } from 'react';
import type { Section, Step } from '@/lib/brief';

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
  window.addEventListener(CHANGE, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener('storage', onChange);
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

// A section marked done before its steps had boxes counts as all of them.
export const isStepDone = (done: string[], section: Section, step: Step) =>
  done.includes(section.id) || done.includes(step.id);

export const isDone = (done: string[], section: Section) =>
  done.includes(section.id) ||
  (section.steps.length > 0 &&
    section.steps.every(step => done.includes(step.id)));

// Marks are stored by heading id and step title, not position, so they stay put
// when a brief gains, loses or reorders others.
export function useDoneSections(slug: string) {
  const key = `youbuildit:done:${slug}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => '[]'
  );
  const done = useMemo(() => parse(raw), [raw]);
  const save = (marks: string[]) => {
    const next = JSON.stringify(marks);
    try {
      localStorage.setItem(key, next);
      memory.delete(key);
    } catch {
      memory.set(key, next);
    }
    window.dispatchEvent(new Event(CHANGE));
  };
  const toggle = (id: string) =>
    save(done.includes(id) ? done.filter(item => item !== id) : [...done, id]);
  const toggleStep = (section: Section, step: Step) => {
    if (!done.includes(section.id)) return toggle(step.id);
    // Unticking one step of a section mark leaves the others ticked.
    const others = section.steps.map(s => s.id).filter(id => id !== step.id);
    save([...done.filter(id => id !== section.id), ...others]);
  };
  return { done, toggle, toggleStep };
}
