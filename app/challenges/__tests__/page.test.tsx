import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChallengesPage from '../page';

vi.mock('@/lib/challenges', () => ({
  listChallenges: () =>
    Promise.reject(new Error("Can't reach database server")),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/challenges',
}));

describe('challenge library page', () => {
  // Intent: the approved library plan: a failed load says so and offers a
  // retry, rather than reading as an empty library.
  it('says the list failed to load and offers Try again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(await ChallengesPage());

    expect(screen.getByRole('alert').textContent).toBe(
      'Challenges could not be loaded.'
    );
    expect(
      screen.getByRole('link', { name: 'Try again' }).getAttribute('href')
    ).toBe('/challenges');
    expect(screen.queryByText('No challenges found')).toBeNull();
  });
});
