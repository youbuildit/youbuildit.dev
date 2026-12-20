import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import catalog from './catalog.json' with { type: 'json' };

const levels = ['Beginner', 'Intermediate', 'Advanced'];

// The seed holds the public catalog and one test fixture.
const published = catalog.length + 1;

// Intent: a title and its badge never touch.
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`card titles stay clear of their level at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/challenges');
    const cards = page.locator('a[href^="/challenge/"]:has(h3)');
    await expect(cards).toHaveCount(published);
    const gaps = await cards.evaluateAll(
      (links, names) =>
        links.map(link => {
          const badge = [...link.querySelectorAll('span')]
            .find(span => names.includes(span.textContent!))!
            .getBoundingClientRect();
          const title = document.createRange();
          title.selectNodeContents(link.querySelector('h3')!);
          return Math.min(
            ...[...title.getClientRects()].map(line =>
              Math.hypot(
                Math.max(0, badge.left - line.right, line.left - badge.right),
                Math.max(0, badge.top - line.bottom, line.top - badge.bottom)
              )
            )
          );
        }),
      levels
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(8);
  });
}

// Intent: every badge passes AA contrast. A gradient
// comes back from axe as incomplete, so incomplete badges fail too.
test('the library badges pass the contrast check', async ({ page }) => {
  await page.goto('/challenges');
  await expect(page.locator('a[href^="/challenge/"]:has(h3)')).toHaveCount(
    published
  );
  const results = await new AxeBuilder({ page })
    .withRules(['color-contrast'])
    .analyze();
  const badges = async (rules: typeof results.passes) => {
    const texts = await Promise.all(
      rules
        .flatMap(rule => rule.nodes)
        .map(node => page.locator(String(node.target[0])).textContent())
    );
    return texts.filter(text => levels.includes(text!));
  };
  expect(results.violations).toEqual([]);
  expect(await badges(results.incomplete)).toEqual([]);
  expect(await badges(results.passes)).toHaveLength(published);
});

// Intent: filters carry the chevrons, and phones drop them, in the library
// and at 600px and under in quick search, so all the filters fit.
test('the difficulty filters draw the level chevrons', async ({ page }) => {
  await page.goto('/challenges');
  const library = page.getByRole('group', { name: 'Challenge level' });
  for (const [index, level] of levels.entries())
    await expect(
      library.getByRole('button', { name: level }).locator('svg path')
    ).toHaveCount(index + 1);
  await page.keyboard.press('Control+k');
  const filters = page.getByRole('group', { name: 'Challenge difficulty' });
  for (const [index, level] of levels.entries())
    await expect(
      filters.getByRole('button', { name: level }).locator('svg path')
    ).toHaveCount(index + 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(filters.locator('svg:visible')).toHaveCount(0);
  await expect(library.locator('svg:visible')).toHaveCount(0);
  await expect(
    filters.getByRole('button', { name: 'Advanced' })
  ).toBeInViewport({ ratio: 1 });
});
