'use client';

import { useState } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import Footer from '@/components/sections/Footer';
import LibraryCard from '@/components/LibraryCard';
import LevelMark from '@/components/ui/LevelMark';
import { FilterDropdown } from '@/components/ui/FilterDropdown';
import {
  levels,
  matchesChallenge,
  sortChallenges,
  sorts,
  type Sort,
} from '@/lib/library';
import type { ClientChallenge } from '@/types/challenge';

const sortKeys = Object.keys(sorts) as Sort[];

export default function ChallengesPageContent({
  challenges,
}: {
  // Null when the list could not be read.
  challenges: ClientChallenge[] | null;
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const category = params.get('category') || 'All';
  const level = levels.find(name => name === params.get('difficulty')) ?? 'All';
  const sort = sortKeys.find(key => key === params.get('sort')) ?? 'easiest';
  const row = params.get('view') === 'list';
  const search = params.get('search') ?? '';
  // The field keeps its own text: an address update lands too late to drive it.
  const [query, setQuery] = useState(search);
  const [addressed, setAddressed] = useState(search);
  if (addressed !== search) {
    setAddressed(search);
    setQuery(search);
  }

  // Choices live in the address, so Back and shared links restore them.
  // replaceState updates it without asking the server for the list again.
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      // Default choices stay out of the address; a search is kept as typed.
      if (!value || (key !== 'search' && /^(All|easiest)$/.test(value)))
        next.delete(key);
      else next.set(key, value);
    }
    const text = next.toString();
    window.history.replaceState(
      null,
      '',
      text ? `${pathname}?${text}` : pathname
    );
  };

  const found = (challenges ?? []).filter(
    challenge =>
      matchesChallenge(challenge, query) &&
      (category === 'All' || challenge.category === category)
  );
  const shown = sortChallenges(
    found.filter(
      challenge => level === 'All' || challenge.difficulty === level
    ),
    sort
  );
  const categories = [
    ...new Set((challenges ?? []).map(challenge => challenge.category)),
  ].sort();
  const dropdown =
    'h-[46px] max-w-full flex-auto rounded-xl bg-card min-[601px]:flex-none min-[601px]:min-w-[140px]';

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="site-wrap flex-1 pb-16 pt-6 md:pt-12">
        <p className="eyebrow mb-3">The challenge library</p>
        <h1 className="mb-3 text-4xl font-medium tracking-tight md:text-5xl">
          Find your next build.
        </h1>
        <p className="mb-6 text-base leading-relaxed text-muted-foreground">
          Pick a tool you’re curious about, choose your language, and make it
          work.
        </p>

        {!challenges ? (
          <div className="rounded-xl border border-border bg-card p-6">
            <p role="alert" className="mb-4">
              Challenges could not be loaded.
            </p>
            {/* A plain link: a full load reads again, even without JavaScript. */}
            <a
              href={params.size ? `${pathname}?${params}` : pathname}
              className="studio-button min-h-11"
            >
              Try again
            </a>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 min-[601px]:flex-nowrap">
              <div className="relative w-full min-[601px]:w-auto min-[601px]:flex-1">
                <Search
                  className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search challenges"
                  placeholder="Search by tool, topic, or skill"
                  value={query}
                  onChange={event => {
                    setQuery(event.target.value);
                    update({ search: event.target.value });
                  }}
                  className="h-[46px] w-full rounded-xl border border-[#b9c3ac] bg-card pl-12 pr-3 text-base focus:border-transparent focus:ring-2 focus:ring-[var(--brand)] min-[601px]:text-[15px]"
                />
              </div>
              <FilterDropdown
                value={category}
                onValueChange={value => update({ category: value })}
                options={['All', ...categories]}
                placeholder="All categories"
                className={dropdown}
              />
              <FilterDropdown
                label="Sort:"
                value={sorts[sort]}
                onValueChange={value =>
                  update({
                    sort: sortKeys.find(key => sorts[key] === value)!,
                  })
                }
                options={Object.values(sorts)}
                className={dropdown}
              />
            </div>

            <div className="mb-3 mt-3 flex min-[601px]:mb-5 min-[601px]:mt-3.5 items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Challenge level"
                className="flex flex-wrap min-[601px]:gap-1"
              >
                {(['All', ...levels] as const).map(name => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={level === name}
                    onClick={() => update({ difficulty: name })}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] hover:bg-secondary aria-pressed:bg-[var(--brand-light)] aria-pressed:text-[var(--brand)] min-[601px]:min-h-10 min-[601px]:px-3.5 min-[601px]:text-sm"
                  >
                    <span className="hidden text-[var(--brand)] min-[601px]:inline">
                      <LevelMark level={name} />
                    </span>
                    {name}{' '}
                    <span
                      className={level === name ? '' : 'text-muted-foreground'}
                    >
                      {name === 'All'
                        ? found.length
                        : found.filter(item => item.difficulty === name).length}
                    </span>
                  </button>
                ))}
              </div>
              <div
                role="group"
                aria-label="View"
                className="hidden shrink-0 overflow-hidden rounded-lg border border-border bg-card min-[601px]:flex"
              >
                {['Cards', 'List'].map(name => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={row === (name === 'List')}
                    onClick={() =>
                      update({ view: name === 'List' ? 'list' : null })
                    }
                    className="min-h-[38px] px-4 text-[13px] font-medium aria-pressed:bg-[var(--brand)] aria-pressed:text-white"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="sr-only">Challenges</h2>
            <p role="status" className="sr-only">
              {shown.length} {shown.length === 1 ? 'challenge' : 'challenges'}
            </p>
            {shown.length ? (
              <ul
                className={
                  row
                    ? 'grid gap-3 min-[601px]:gap-0 min-[601px]:overflow-hidden min-[601px]:rounded-xl min-[601px]:border min-[601px]:border-b-0 min-[601px]:border-border'
                    : 'grid auto-rows-fr gap-3 min-[601px]:gap-4 min-[700px]:grid-cols-2 min-[1240px]:grid-cols-3'
                }
              >
                {shown.map(challenge => (
                  <li key={challenge.slug} className="min-w-0">
                    <LibraryCard challenge={challenge} row={row} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-12 text-center">
                <h3 className="mb-2 text-lg font-semibold">
                  No challenges found
                </h3>
                <p className="mb-2 text-muted-foreground">
                  Try adjusting your search terms or filters to find what
                  you&apos;re looking for.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    // `tier` is a parameter of old shared links.
                    update({
                      search: null,
                      category: null,
                      difficulty: null,
                      tier: null,
                    });
                  }}
                  className="min-h-11 text-[var(--brand)] hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
