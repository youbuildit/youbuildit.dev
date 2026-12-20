import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import catalog from './catalog.json' with { type: 'json' };

// The seed holds the public catalog and one test fixture.
const published = catalog.length + 1;
const cards = (page: Page) => page.locator('li a[href^="/challenge/"]');
const boxes = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluateAll(elements =>
      elements
        .filter(element => element.getBoundingClientRect().width > 0)
        .map(element => element.getBoundingClientRect().toJSON() as DOMRect)
    );

// Intent: the approved library plan: nine whole cards of one height on the
// first 1440 x 900 screen.
test('the first desktop screen holds nine whole cards', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/challenges');
  const found = await boxes(page, 'li a[href^="/challenge/"]');
  expect(found).toHaveLength(published);
  expect(found.filter(box => box.bottom <= 900)).toHaveLength(9);
  expect(new Set(found.map(box => Math.round(box.height))).size).toBe(1);
});

// Intent: the approved library plan: phones show cards only, with 44px tap
// areas, a search hint that fits and no sideways scrolling.
test('a phone gets roomy controls and cards, never the list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/challenges?view=list');
  await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
  const [first, second] = await boxes(page, 'li a[href^="/challenge/"]');
  expect(second.top - first.bottom).toBeGreaterThan(0);
  const targets = await boxes(
    page,
    'header a, header button, #main input, #main button, li a'
  );
  expect(Math.min(...targets.map(box => box.height))).toBeGreaterThanOrEqual(
    44
  );
  expect(
    await page.getByRole('searchbox').evaluate((input: HTMLInputElement) => {
      const style = getComputedStyle(input);
      const context = document.createElement('canvas').getContext('2d')!;
      context.font = style.font;
      return (
        context.measureText(input.placeholder).width <=
        input.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight)
      );
    })
  ).toBe(true);
  // A narrower phone, at the height its browser's bars leave.
  await page.setViewportSize({ width: 360, height: 664 });
  const sorted = page.locator('button .truncate').last();
  expect(await sorted.evaluate(e => e.scrollWidth - e.clientWidth)).toBe(0);
  await page.getByRole('button', { name: 'All categories' }).click();
  // Measured before the click, which would scroll a cut-off item into reach.
  await expect(page.getByRole('menu')).toBeInViewport({ ratio: 1 });
  await page.getByRole('menuitem', { name: 'Web Development' }).click();
  await expect(page).toHaveURL(/category=Web\+Development/);
  await page.getByRole('searchbox').fill('antidisestablishment'.repeat(8));
  await expect(page.getByText('No challenges found')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360
  );
});

// Intent: the approved library plan: search covers category, and the search,
// level, sort and view stay in the address.
test('choices narrow the list and survive a reload', async ({ page }) => {
  await page.goto('/challenges');
  // Typed, not filled: phones capitalize the first letter, and "All" or
  // "easiest" are also default choices.
  for (const words of ['Allocator', 'easiest']) {
    await page.getByRole('searchbox').fill('');
    await page.getByRole('searchbox').pressSequentially(words, { delay: 50 });
    await expect(page.getByRole('searchbox')).toHaveValue(words);
  }
  await page.getByRole('searchbox').fill('  networking ');
  await expect(cards(page)).toHaveCount(6);
  await expect(page.getByRole('status')).toHaveText('6 challenges');
  const levels = page.getByRole('group', { name: 'Challenge level' });
  await levels.getByRole('button', { name: /^Advanced/ }).click();
  await page.getByRole('button', { name: 'Sort: Easiest first' }).click();
  await page.getByRole('menuitem', { name: 'Hardest first' }).click();
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(page).toHaveURL(
    '/challenges?search=++networking+&difficulty=Advanced&sort=hardest&view=list'
  );
  const shown = await cards(page).locator('h3').allTextContents();
  await page.reload();
  await expect(cards(page).locator('h3')).toHaveText(shown);
  await expect(
    page.getByRole('button', { name: 'Sort: Hardest first' })
  ).toBeVisible();
  await expect(
    levels.getByRole('button', { name: /^Advanced/ })
  ).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('networking');
  await expect(page.getByRole('option')).toHaveCount(6);
});

// Intent: the approved library plan: Back returns to the same place.
test('Back returns to the same place in a sorted library', async ({ page }) => {
  await page.goto('/challenges');
  await page.getByRole('button', { name: 'Sort: Easiest first' }).click();
  await page.getByRole('menuitem', { name: 'Hardest first' }).click();
  // The closing menu hands focus back and scrolls to its button; let it finish.
  await expect(
    page.getByRole('button', { name: 'Sort: Hardest first' })
  ).toBeFocused();
  const card = cards(page).nth(17);
  await card.evaluate(element =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' })
  );
  const place = await page.evaluate(() => scrollY);
  const title = await card.locator('h3').textContent();
  // A dispatched click leaves the page where it is; a real one may scroll.
  await card.dispatchEvent('click');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(title!);
  // At once: a glide to the top would still be under way, and would follow Back.
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL('/challenges?sort=hardest');
  await expect
    .poll(async () => Math.abs((await page.evaluate(() => scrollY)) - place))
    .toBeLessThan(8);
  await expect(card.locator('h3')).toHaveText(title!);
});

// Intent: the approved library plan: the server sends the list with the page.
test('the list arrives without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  await page.goto('/challenges');
  await expect(cards(page)).toHaveCount(published);
  await page.goto('/challenges?category=Database');
  await expect(cards(page)).toHaveCount(
    catalog.filter(challenge => challenge.category === 'Database').length
  );
  await context.close();
});

// Intent: the approved library plan: every button is named, the header search
// button by its visible words, and quick search's highlight reads at 4.5 to 1.
test('controls are named and legible', async ({ page }) => {
  const check = async () =>
    (
      await new AxeBuilder({ page })
        .withRules([
          'button-name',
          'label',
          'label-content-name-mismatch',
          'color-contrast',
        ])
        .analyze()
    ).violations.map(violation => [
      violation.id,
      violation.nodes.map(node => node.target),
    ]);
  for (const [width, route] of [
    [1440, '/challenges'],
    [390, '/challenges'],
    [1440, '/docs'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    expect(await check(), `${route} at ${width}px`).toEqual([]);
  }
  await page.goto('/challenges');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('option').first()).toHaveAttribute(
    'aria-selected',
    'true'
  );
  expect(await check(), 'quick search').toEqual([]);
});
