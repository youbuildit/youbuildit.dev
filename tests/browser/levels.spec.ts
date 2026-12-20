import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const levels = ['Beginner', 'Intermediate', 'Advanced'];

// Published titles and levels, among them those that crowded their badge.
const challenges = [
  ['build-your-own-tail', 'Build Your Own tail Tool', 'Beginner'],
  ['build-your-own-csv-parser', 'Build Your Own CSV Parser', 'Intermediate'],
  ['build-your-own-sqlite', 'Build Your Own SQLite Clone', 'Advanced'],
  ['build-your-own-websocket', 'Build Your Own WebSocket Server', 'Advanced'],
  ['build-your-own-xml-parser', 'Build Your Own XML Parser', 'Advanced'],
  ['build-your-own-shell', 'Build Your Own Shell', 'Advanced'],
  ['build-your-own-awk', 'Build Your Own awk Tool', 'Advanced'],
  [
    'build-your-own-memory-allocator',
    'Build Your Own Memory Allocator',
    'Advanced',
  ],
].map(([slug, title, difficulty]) => ({
  slug,
  title,
  difficulty,
  summary: title,
  category: 'Command Line',
  skills: ['Parsing'],
  estimatedTime: '3-4 hours',
  hasSolution: false,
}));

test.beforeEach(async ({ page }) => {
  await page.route('**/api/challenges', route =>
    route.fulfill({ json: challenges })
  );
});

// Intent: approved badge plan; a title and its badge never touch.
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`card titles stay clear of their level at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/challenges');
    const cards = page.locator('a[href^="/challenge/"]:has(h3)');
    await expect(cards).toHaveCount(challenges.length);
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

// Intent: approved badge plan; every badge passes AA contrast. A gradient
// comes back from axe as incomplete, so incomplete badges fail too.
test('the library badges pass the contrast check', async ({ page }) => {
  await page.goto('/challenges');
  await expect(page.locator('a[href^="/challenge/"]:has(h3)')).toHaveCount(
    challenges.length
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
  expect(await badges(results.passes)).toHaveLength(challenges.length);
});

// Intent: approved badge plan; filters carry the chevrons, and quick search
// drops them at 600px and under so all four filters fit a phone.
test('the difficulty filters draw the level chevrons', async ({ page }) => {
  await page.goto('/challenges');
  await page.getByRole('button', { name: 'All Difficulties' }).click();
  for (const [index, level] of levels.entries())
    await expect(
      page.getByRole('menuitem', { name: level }).locator('svg path')
    ).toHaveCount(index + 1);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  const filters = page.getByRole('group', { name: 'Challenge difficulty' });
  for (const [index, level] of levels.entries())
    await expect(
      filters.getByRole('button', { name: level }).locator('svg path')
    ).toHaveCount(index + 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(filters.locator('svg:visible')).toHaveCount(0);
  await expect(
    filters.getByRole('button', { name: 'Advanced' })
  ).toBeInViewport({ ratio: 1 });
});
