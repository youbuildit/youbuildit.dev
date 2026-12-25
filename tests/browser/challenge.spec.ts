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
  // A button that needs a script to work is not offered without one.
  await expect(page.getByRole('button', { name: /Mark done/ })).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Related Challenges' })
  ).toBeVisible();
  // The section list is open without a script to open it.
  await expect(
    sections(page).getByRole('link', { name: 'Extra Credit' })
  ).toBeVisible();
  await context.close();
});

// The approved next round: long samples, a return visit, steps and endings.
const language = '/challenge/build-your-own-programming-language';
const marksKey = 'youbuildit:done:build-your-own-programming-language';

test('a long sample opens short and copies whole', async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(language);
  const sample = page.locator('.brief-code', { hasText: 'class TokenType' });
  const code = sample.locator('pre');
  const height = async () => (await code.boundingBox())!.height;
  // 18 lines of 13px type at 1.5, inside 1em of padding.
  expect(await height()).toBe(364);
  await sample.getByRole('button', { name: 'Copy' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split('\n')).toHaveLength(287);
  await sample.getByRole('button', { name: 'Show all 287 lines' }).click();
  expect(await height()).toBeGreaterThan(5000);
  const fewer = sample.getByRole('button', { name: 'Show fewer lines' });
  await fewer.scrollIntoViewIfNeeded();
  await fewer.click();
  await expect(
    sample.getByRole('button', { name: /Show all/ })
  ).toBeInViewport();
  const plain = await browser.newContext({ javaScriptEnabled: false });
  const bare = await plain.newPage();
  await bare.goto(`http://127.0.0.1:4318${language}`);
  const whole = bare.locator('.brief-code', { hasText: 'class TokenType' });
  expect((await whole.locator('pre').boundingBox())!.height).toBeGreaterThan(
    5000
  );
  await expect(whole.getByRole('button')).toHaveCount(0);
  await plain.close();
});

test('a returning reader continues where they stopped', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(language);
  const main = page.getByRole('main');
  const bar = sections(page).getByRole('button', { name: 'On this page' });
  await expect(main).toContainText('Build it in your own editor');
  await expect(bar).toContainText('Introduction');
  const note = page.locator('.brief-start');
  const height = (await note.boundingBox())!.height;
  // Marks as the live site already writes them: section ids only.
  await page.evaluate(
    key =>
      localStorage.setItem(
        key,
        '["the-challenge","language-features","example-language-syntax"]'
      ),
    marksKey
  );
  await page.reload();
  await expect(note).toContainText(
    '3 of 8 sections done. Next: Implementation Architecture'
  );
  expect((await note.boundingBox())!.height).toBe(height);
  await expect(bar).toContainText('3 of 8 done');
  await note.getByRole('link', { name: 'Continue' }).click();
  await expect(
    page.getByRole('heading', { name: 'Implementation Architecture' })
  ).toBeFocused();
  await page.evaluate(
    key =>
      localStorage.setItem(
        key,
        JSON.stringify(
          [...document.querySelectorAll('.brief-text h2')].map(h => h.id)
        )
      ),
    marksKey
  );
  await page.reload();
  await expect(note).toContainText('All 8 sections done.');
  await note.getByRole('link', { name: 'Reference solution' }).click();
  await expect(page.locator('#reference-solution')).toBeFocused();
});

test('steps are ticked one by one and finish their section', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(language);
  const boxes = page.locator('.brief-text').getByRole('checkbox');
  await expect(boxes).toHaveCount(5);
  await page.getByRole('checkbox', { name: '1. Lexical Analysis' }).check();
  await page.getByRole('checkbox', { name: '2. Syntax Analysis' }).check();
  await page.reload();
  const entry = sections(page).getByRole('link', {
    name: 'Implementation Steps',
  });
  await expect(entry).toContainText('2 of 5');
  await page.getByRole('link', { name: 'Continue' }).click();
  await expect(
    page.getByRole('heading', { name: 'The Challenge', exact: true })
  ).toBeFocused();
  // A section marked done before steps had boxes ticks them all.
  await page.evaluate(
    key => localStorage.setItem(key, '["implementation-steps"]'),
    marksKey
  );
  await page.reload();
  await expect(entry).toContainText('Done');
  for (const box of await boxes.all()) await expect(box).toBeChecked();
  await boxes.nth(2).uncheck();
  await expect(entry).toContainText('4 of 5');
  await expect(
    page.locator('.brief-end', { hasText: 'steps done' })
  ).toHaveText('4 of 5 steps doneNext: Runtime Environment');
});

test('a section ends with its mark and the way on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const end = page.locator('.brief-end').first();
  await expect(
    end.getByRole('button', { name: 'Mark done: The Challenge' })
  ).toBeVisible();
  await end.getByRole('link', { name: 'Next: Supported Features' }).click();
  await expect(
    page.getByRole('heading', { name: 'Supported Features' })
  ).toBeFocused();
  // A window this tall reaches the page's end, where the last entries never
  // reach the top, so the list must take the choice from the link.
  await page.setViewportSize({ width: 1440, height: 2400 });
  await page.goto(language);
  await page.getByRole('link', { name: 'Next: Reference solution' }).click();
  await expect(
    sections(page).getByRole('link', { name: 'Reference solution' })
  ).toHaveAttribute('aria-current', 'location');
});

test('related challenges and one-line files read plainly', async ({ page }) => {
  await page.goto('/challenge/browser-test-word-counter');
  // The library card drops the words every title repeats.
  await expect(
    page.getByRole('main').getByRole('heading', { level: 3 }).last()
  ).not.toContainText('Build Your Own');
  await page.getByRole('button', { name: 'Browse files' }).click();
  await expect(page.getByRole('button', { name: /version\.py/ })).toContainText(
    /1 line(?!s)/
  );
});
