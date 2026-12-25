'use client';

import { useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export default function CodeFold({
  lines,
  children,
}: {
  lines: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggle = ({
    currentTarget: button,
  }: React.MouseEvent<HTMLButtonElement>) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpen(!open));
    // Folding removes the lines above; keep the button under the reader.
    if (open)
      window.scrollBy({
        top: button.getBoundingClientRect().top - before,
        behavior: 'instant',
      });
  };
  return (
    <div className="brief-fold" data-open={open}>
      {children}
      <button type="button" aria-expanded={open} onClick={toggle}>
        {open ? 'Show fewer lines' : `Show all ${lines} lines`}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
