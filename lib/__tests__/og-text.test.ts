import { describe, it, expect } from 'vitest';
import { clipTitle } from '../og-text';

// Intent: share image titles past 84 characters are cut at a word.
describe('clipTitle', () => {
  const full =
    'Build your own version of the Unix word count tool with streaming input and locale support';

  it('cuts a long title after its last whole word', () => {
    expect(clipTitle(full)).toBe(
      'Build your own version of the Unix word count tool with streaming input and locale…'
    );
  });

  it('keeps a word that ends exactly on the limit', () => {
    expect(clipTitle(full, 71)).toBe(
      'Build your own version of the Unix word count tool with streaming input…'
    );
  });
});
