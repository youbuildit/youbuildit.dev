'use client';

import { Check } from 'lucide-react';
import { useDoneSections } from '@/hooks/useDoneSections';

export default function DoneButton({
  slug,
  id,
  title,
}: {
  slug: string;
  id: string;
  title: string;
}) {
  const { done, toggle } = useDoneSections(slug);
  const pressed = done.includes(id);
  return (
    <button
      type="button"
      className="brief-done"
      aria-pressed={pressed}
      aria-label={`${pressed ? 'Done' : 'Mark done'}: ${title}`}
      onClick={() => toggle(id)}
    >
      <Check size={14} aria-hidden="true" />
      {pressed ? 'Done' : 'Mark done'}
    </button>
  );
}
