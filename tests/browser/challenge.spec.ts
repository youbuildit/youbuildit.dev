import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Intent: the approved challenge page plan. Each test names its part of it.
const route = '/challenge/build-your-own-json-parser';
const sections = (page: Page) =>
  page.getByRole('navigation', { name: 'On this page' });

// "At most 75 characters a line on desktop", "no sideways scrolling".
for (const [width, size] of [
  [1440, '17px'],
  [390, '16px'],
] as const) {
  test(`the brief stays readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    const longest = await page.locator('.brief-text').evaluate(brief => {
      const lines = new Map<string, number>();
      brief.querySelectorAll('p, li').forEach((block, index) => {
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        for (let node; (node = walker.nextNode());)
          for (let i = 0; i < node.textContent!.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const box = range.getClientRects()[0];
            if (!box) continue;
            const line = `${index}:${Math.round((box.top + box.bottom) / 12)}`;
            lines.set(line, (lines.get(line) ?? 0) + 1);
          }
      });
      return Math.max(...lines.values());
    });
    expect(longest).toBeLessThanOrEqual(75);
    await expect(page.locator('.brief-text p').first()).toHaveCSS(
      'font-size',
      size
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    ).toBe(true);
    // "axe finds no code area the keyboard cannot scroll".
    const { violations } = await new AxeBuilder({ page })
      .include('.brief-page')
      .analyze();
    expect(violations).toEqual([]);
  });
}

// "Choosing a section moves focus to its heading"; the list replaces the
// contents box; on phones one bar with the current section opens it.
for (const width of [1440, 820, 390]) {
  test(`the section list leads to a section at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    // Jumps land at once, so a position read afterwards is settled.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(
      page.getByRole('heading', { name: 'Table of Contents' })
    ).toHaveCount(0);
    const bar = sections(page).getByRole('button', { name: 'On this page' });
    if (width < 1024) await bar.click();
    const link = sections(page).getByRole('link', { name: 'Example Usage' });
    await link.click();
    const heading = page.getByRole('heading', { name: 'Example Usage' });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    if (width < 1024) {
      await expect(link).toBeHidden();
      await expect(bar).toContainText('Example Usage');
      await expect(bar).toBeInViewport();
      const stuck = (await bar.boundingBox())!;
      expect(stuck.height).toBeGreaterThanOrEqual(44);
      // "Under the header": the header never covers the stuck bar.
      const header = (await page.locator('.header-inner').boundingBox())!;
      expect(stuck.y).toBeGreaterThanOrEqual(header.y + header.height);
      // Keyboard focus reaching the stuck bar must not move the reader.
      const place = await page.evaluate(() => window.scrollY);
      await bar.focus();
      expect(await page.evaluate(() => window.scrollY)).toBe(place);
    } else await expect(link).toHaveAttribute('aria-current', 'location');
  });
}

// "A language label, the docs' Copy button and keyboard scrolling".
test('a code sample can be copied and scrolled by keyboard', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const sample = page.locator('.brief-code', {
    hasText: '# Parse a JSON object',
  });
  await expect(sample.locator('figcaption span')).toHaveText('python');
  await sample.getByRole('button', { name: 'Copy' }).click();
  await expect(sample.getByRole('button', { name: 'Copied' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^# Parse a JSON object\njson_string = /);
  expect(copied).toMatch(/\n# Output: Error: Unexpected token at position 20$/);
  const code = sample.getByRole('group', { name: 'python code' });
  // Chrome focuses any scroller by itself; other browsers need this.
  await expect(code).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('Tab');
  await expect(code).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => code.evaluate(el => el.scrollLeft))
    .toBeGreaterThan(0);
});

// "Mark sections done, saved only in their browser and surviving edited
// briefs". The stored list holds a section this brief no longer has.
test('section marks stay with their sections', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.length)
      localStorage.setItem(
        'youbuildit:done:build-your-own-json-parser',
        '["removed-section","extra-credit"]'
      );
  });
  await page.goto(route);
  const list = sections(page);
  await expect(list).toContainText('1 of 5 done');
  const sent: string[] = [];
  page.on('request', request => {
    if (request.method() !== 'GET') sent.push(request.url());
  });
  await page.getByRole('button', { name: 'Mark done: The Challenge' }).click();
  await page.reload();
  await expect(list).toContainText('2 of 5 done');
  await expect(
    page.getByRole('button', { name: 'Done: The Challenge' })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('link', { name: /Extra Credit/ })).toContainText(
    'Done'
  );
  expect(sent).toEqual([]);
});

// "One facts row", the start note, one feedback line, related shown at once.
test('the page says how to start and ends plainly', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:4318${route}`);
  await expect(page.getByRole('main')).toContainText(
    'Build it in your own editor, in any language. No account, nothing to submit. Compare with the reference solution when yours works.'
  );
  await expect(
    page.getByRole('link', { name: 'How to start' })
  ).toHaveAttribute('href', '/docs/getting-started');
  await expect(
    page.getByRole('link', { name: 'Share feedback' }).last()
  ).toBeVisible();
  await expect(page.getByText('Ready to start building?')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Related Challenges' })
  ).toBeVisible();
  // The section list is open without a script to open it.
  await expect(
    sections(page).getByRole('link', { name: 'Extra Credit' })
  ).toBeVisible();
  await context.close();
});
