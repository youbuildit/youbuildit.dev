import Link from 'next/link';
import { Clock } from 'lucide-react';
import DifficultyTag from '@/components/ui/DifficultyTag';
import { shortTitle } from '@/lib/library';
import { cn } from '@/lib/utils';
import type { ClientChallenge } from '@/types/challenge';

// A card in the library grid. As a list row from 601px up; phones keep cards.
export default function LibraryCard({
  challenge,
  row,
}: {
  challenge: ClientChallenge;
  row: boolean;
}) {
  return (
    <Link
      href={`/challenge/${challenge.slug}`}
      className={cn(
        'group flex h-full min-w-0 flex-col break-words min-[601px]:py-5 min-[1360px]:px-[22px] rounded-xl border border-border bg-card px-4 py-3.5 transition hover:border-[var(--brand)] hover:shadow-lg motion-safe:hover:-translate-y-1',
        row &&
          'min-[601px]:rounded-none min-[601px]:border-x-0 min-[601px]:border-t-0 min-[601px]:py-4 min-[601px]:hover:translate-y-0 min-[601px]:hover:bg-secondary min-[601px]:hover:shadow-none'
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs min-[1360px]:gap-x-3 min-[1360px]:text-[13px]">
        <DifficultyTag difficulty={challenge.difficulty} />
        <span className="inline-flex items-center gap-1.5">
          <Clock
            className="h-3.5 w-3.5 text-[var(--brand)]"
            aria-hidden="true"
          />
          {challenge.estimatedTime}
        </span>
        <span className="ml-auto text-muted-foreground">
          {challenge.category}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-7 min-[601px]:mt-3 min-[601px]:text-xl text-card-foreground group-hover:text-[var(--brand)]">
        {shortTitle(challenge.title)}
      </h3>
      <p
        className={cn(
          'line-clamp-1 min-[601px]:mt-1 text-sm leading-[23px] text-muted-foreground',
          !row && 'min-[601px]:[-webkit-line-clamp:2]'
        )}
      >
        {challenge.summary}
      </p>
    </Link>
  );
}
