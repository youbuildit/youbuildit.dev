'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { isDone, isStepDone, useDoneSections } from '@/hooks/useDoneSections';
import type { Section } from '@/lib/brief';
import { focusTarget } from '@/lib/toc-utils';

export default function TableOfContents({
  slug,
  sections,
  extras,
}: {
  slug: string;
  sections: Section[];
  extras: Omit<Section, 'steps'>[];
}) {
  const all = [...sections, ...extras];
  const ids = all.map(section => section.id).join(' ');
  const [current, setCurrent] = useState('');
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const chosen = useRef('');
  const { done } = useDoneSections(slug);
  const marked = sections.filter(section => isDone(done, section)).length;

  useEffect(() => {
    const update = () => {
      const padding =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop
        ) || 0;
      const order = ids.split(' ');
      // Above the first section the reader is in the introduction.
      let reached = '';
      for (const id of order) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= padding + 40)
          reached = id;
      }
      // At the end of the page the last sections can never reach the top.
      const bottom = window.innerHeight + window.scrollY;
      if (
        window.scrollY > 0 &&
        bottom >= document.documentElement.scrollHeight - 2
      ) {
        const picked = order.indexOf(chosen.current);
        reached =
          order[picked > order.indexOf(reached) ? picked : order.length - 1];
      }
      setCurrent(reached);
    };
    // Any link to a part of the page chooses it, not only this list's own.
    const follow = () => {
      chosen.current = window.location.hash.slice(1);
      update();
    };
    follow();
    window.addEventListener('hashchange', follow);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('hashchange', follow);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  // Also covers a link to the address already shown, which changes nothing.
  const choose = (id: string) => {
    setOpen(false);
    // Nothing scrolls, so nothing else would mark it, at the end of the page.
    chosen.current = id;
    setCurrent(id);
    focusTarget(id);
  };
  const mark = (section: Section) => {
    if (isDone(done, section)) return <small>Done</small>;
    const ticked = section.steps.filter(s => isStepDone(done, section, s));
    return ticked.length ? (
      <small>
        {ticked.length} of {section.steps.length}
      </small>
    ) : null;
  };
  const link = (
    section: Pick<Section, 'id' | 'text'>,
    progress?: React.ReactNode
  ) => (
    <li key={section.id}>
      <a
        href={`#${section.id}`}
        aria-current={current === section.id ? 'location' : undefined}
        onClick={() => choose(section.id)}
      >
        <span>{section.text}</span>
        {progress}
      </a>
    </li>
  );

  return (
    <nav
      className="brief-nav"
      aria-label="On this page"
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="brief-sections"
        onClick={() => setOpen(!open)}
      >
        {marked > 0 ? (
          <span>
            <span className="sr-only">On this page, </span>
            {marked} of {sections.length} done
          </span>
        ) : (
          <span>On this page</span>
        )}
        <strong>
          {all.find(section => section.id === current)?.text ?? 'Introduction'}
        </strong>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="brief-sections" data-open={open}>
        <p>
          On this page
          {marked > 0 && `, ${marked} of ${sections.length} done`}
        </p>
        <ul>{sections.map(s => link(s, mark(s)))}</ul>
        <ul>{extras.map(s => link(s))}</ul>
      </div>
    </nav>
  );
}
