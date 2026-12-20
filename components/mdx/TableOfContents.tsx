'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useDoneSections } from '@/hooks/useDoneSections';

export interface Section {
  id: string;
  text: string;
}

export default function TableOfContents({
  slug,
  sections,
  extras,
}: {
  slug: string;
  sections: Section[];
  extras: Section[];
}) {
  const all = [...sections, ...extras];
  const ids = all.map(section => section.id).join(' ');
  const [current, setCurrent] = useState(all[0]?.id);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const chosen = useRef('');
  const { done } = useDoneSections(slug);
  const marked = sections.filter(section => done.includes(section.id)).length;

  useEffect(() => {
    const update = () => {
      const padding =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop
        ) || 0;
      const order = ids.split(' ');
      let reached = order[0];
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
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  // The browser still follows the link; this brings focus and the mark along.
  const choose = (id: string) => {
    setOpen(false);
    // Nothing scrolls, so nothing else would mark it, at the end of the page.
    chosen.current = id;
    setCurrent(id);
    document.getElementById(id)?.focus({ preventScroll: true });
  };
  const link = (section: Section) => (
    <li key={section.id}>
      <a
        href={`#${section.id}`}
        aria-current={current === section.id ? 'location' : undefined}
        onClick={() => choose(section.id)}
      >
        <span>{section.text}</span>
        {done.includes(section.id) && <small>Done</small>}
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
        <span>On this page</span>
        <strong>{all.find(section => section.id === current)?.text}</strong>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="brief-sections" data-open={open}>
        <p>
          On this page
          {marked > 0 && `, ${marked} of ${sections.length} done`}
        </p>
        <ul>{sections.map(link)}</ul>
        <ul>{extras.map(link)}</ul>
      </div>
    </nav>
  );
}
