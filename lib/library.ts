import type { ClientChallenge } from '@/types/challenge';

export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const;

export const sorts = {
  easiest: 'Easiest first',
  hardest: 'Hardest first',
  newest: 'Newest first',
};
export type Sort = keyof typeof sorts;

const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, ' ').trim();

// The library and quick search share this, so both find the same challenges.
export const matchesChallenge = (challenge: ClientChallenge, query: string) =>
  normalize(
    `${challenge.title} ${challenge.summary} ${challenge.category} ${challenge.skills.join(' ')}`
  ).includes(normalize(query));

export const shortTitle = (title: string) =>
  title.replace(/^Build Your Own /, '');

// Level, then the low and high end of an estimate such as "2-4 hours".
const effort = ({ difficulty, estimatedTime }: ClientChallenge) => {
  const [low = 0, high = low] = (estimatedTime.match(/\d+/g) ?? []).map(Number);
  return [levels.indexOf(difficulty), low, high];
};

// `challenges` arrives newest first.
export function sortChallenges(challenges: ClientChallenge[], sort: Sort) {
  if (sort === 'newest') return challenges;
  const direction = sort === 'hardest' ? -1 : 1;
  return [...challenges].sort((first, second) => {
    const other = effort(second);
    const difference = effort(first)
      .map((value, index) => value - other[index])
      .find(value => value !== 0);
    return difference
      ? difference * direction
      : shortTitle(first.title).localeCompare(shortTitle(second.title));
  });
}
