import { describe, it, expect } from 'vitest';
import catalog from '../../tests/browser/catalog.json';
import { matchesChallenge, shortTitle, sortChallenges } from '../library';
import type { ClientChallenge } from '@/types/challenge';

// The public library, newest first.
const challenges = catalog as ClientChallenge[];
const titles = (list: ClientChallenge[]) =>
  list.map(challenge => shortTitle(challenge.title));
const find = (query: string) =>
  titles(challenges.filter(challenge => matchesChallenge(challenge, query)));

describe('library search', () => {
  // Intent: the approved library plan: search covers category.
  it('finds challenges by category as well as their words', () => {
    expect(find('networking')).toEqual([
      'Redis',
      'ping Tool',
      'Load Balancer',
      'HTTP Client',
      'Docker',
      'DNS Resolver',
    ]);
  });

  // Intent: the approved library plan: search ignores extra spaces.
  it('ignores extra spaces', () => {
    expect(find('  dns    resolver ')).toEqual(['DNS Resolver']);
    expect(find('   ')).toHaveLength(32);
  });
});

describe('library order', () => {
  // Intent: the approved library plan: by level, then the shortest time.
  it('puts the easiest and quickest first', () => {
    expect(titles(sortChallenges(challenges, 'easiest')).slice(0, 9)).toEqual([
      'cat Tool',
      'head Tool',
      'ls Tool',
      'wc Tool',
      'cut Tool',
      'tail Tool',
      'cp Tool',
      'sort Tool',
      'CSV Parser',
    ]);
  });

  // Intent: the sort menu's other two orders.
  it('can run from the hardest, or newest first', () => {
    expect(sortChallenges(challenges, 'hardest')[0]).toMatchObject({
      difficulty: 'Advanced',
      estimatedTime: '12-15 hours',
    });
    expect(titles(sortChallenges(challenges, 'newest'))[0]).toBe('tail Tool');
  });
});
