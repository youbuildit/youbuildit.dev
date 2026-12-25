'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { isDone, isStepDone, useDoneSections } from '@/hooks/useDoneSections';
import type { Section, Step } from '@/lib/brief';

// The browser follows the link itself; this brings keyboard focus along.
const focus = (id: string) =>
  document.getElementById(id)?.focus({ preventScroll: true });

export function StepBox({
  slug,
  section,
  step,
  children,
}: {
  slug: string;
  section: Section;
  step: Step;
  children: React.ReactNode;
}) {
  const { done, toggleStep } = useDoneSections(slug);
  return (
    <label className="brief-step">
      <input
        id={step.id}
        type="checkbox"
        checked={isStepDone(done, section, step)}
        onChange={() => toggleStep(section, step)}
      />
      <strong>{children}</strong>
    </label>
  );
}

export function SectionEnd({
  slug,
  section,
  next,
}: {
  slug: string;
  section: Section;
  next?: { id: string; text: string };
}) {
  const { done, toggle } = useDoneSections(slug);
  const { id, text, steps } = section;
  const pressed = done.includes(id);
  const ticked = steps.filter(step => isStepDone(done, section, step)).length;
  return (
    <div className="brief-end">
      {steps.length ? (
        <span>
          {ticked} of {steps.length} steps done
        </span>
      ) : (
        <button
          type="button"
          className="brief-done"
          aria-pressed={pressed}
          aria-label={`${pressed ? 'Done' : 'Mark done'}: ${text}`}
          onClick={() => toggle(id)}
        >
          <Check size={14} aria-hidden="true" />
          {pressed ? 'Done' : 'Mark done'}
        </button>
      )}
      {next && (
        <a href={`#${next.id}`} onClick={() => focus(next.id)}>
          Next: {next.text}
        </a>
      )}
    </div>
  );
}

// The first-visit note, until a mark gives the reader a place to return to.
export function StartNote({
  slug,
  sections,
  hasSolution,
}: {
  slug: string;
  sections: Section[];
  hasSolution: boolean;
}) {
  const { done } = useDoneSections(slug);
  const count = sections.filter(section => isDone(done, section)).length;
  const next = sections.find(section => !isDone(done, section));
  const started =
    count > 0 ||
    sections.some(s => s.steps.some(step => done.includes(step.id)));
  // Partway through a Steps section, its first open step is the place.
  const step =
    next?.steps.some(s => done.includes(s.id)) &&
    next.steps.find(s => !done.includes(s.id));
  const target = step ? step.id : next?.id;
  return (
    <div className="brief-start">
      {/* Stays in place, unseen, so the note keeps its height. */}
      <div data-unseen={started}>
        <p>
          <strong>Build it in your own editor, in any language.</strong> No
          account, nothing to submit. Compare with the reference solution when
          yours works.
        </p>
        <Link href="/docs/getting-started">How to start</Link>
      </div>
      {started && (
        <div className="brief-progress">
          <p>
            <strong>
              {next ? `${count} of` : 'All'} {sections.length} sections done.
            </strong>{' '}
            {next && `Next: ${step ? step.title : next.text}`}
          </p>
          <span aria-hidden="true">
            <span style={{ width: `${(count / sections.length) * 100}%` }} />
          </span>
          {target ? (
            <a href={`#${target}`} onClick={() => focus(target)}>
              Continue
            </a>
          ) : (
            hasSolution && (
              <a
                href="#reference-solution"
                onClick={() => focus('reference-solution')}
              >
                Reference solution
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}
