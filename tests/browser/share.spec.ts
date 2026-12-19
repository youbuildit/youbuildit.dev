import { test, expect, type Page } from '@playwright/test';

// Intent: every page shares a solid 1200 x 630 picture; docs pages and the
// challenge list carry their own title, challenges their difficulty and time.
const shareImage = async (page: Page, route: string) => {
  await page.goto(route);
  const url = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content');
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    url!
  );
  return new URL(url!);
};

test('share tags carry each page’s own picture', async ({ page }) => {
  const pictures = [];
  for (const [route, expected] of [
    ['/', {}],
    ['/challenges', { type: 'challenges', title: 'Coding Challenges' }],
    ['/docs', { type: 'docs', title: 'Overview' }],
    ['/docs/local-development', { type: 'docs', title: 'Local development' }],
    [
      '/challenge/browser-test-word-counter',
      {
        type: 'challenge',
        title: 'Test fixture: Word counter',
        difficulty: 'Beginner',
        time: '1 hour',
      },
    ],
  ] as const) {
    const url = await shareImage(page, route);
    expect(Object.fromEntries(url.searchParams), route).toMatchObject(expected);
    expect(url.searchParams.has('description'), route).toBe(false);
    expect(url.searchParams.has('skills'), route).toBe(false);
    pictures.push(url.pathname + url.search);
  }
  expect(pictures[0]).toBe('/og.png');

  for (const picture of pictures) {
    const drawn = await page.evaluate(async source => {
      const response = await fetch(source);
      const bitmap = await createImageBitmap(await response.blob());
      const context = new OffscreenCanvas(
        bitmap.width,
        bitmap.height
      ).getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      return {
        width: bitmap.width,
        height: bitmap.height,
        solid: data.every((value, index) => index % 4 !== 3 || value === 255),
      };
    }, picture);
    expect(drawn, picture).toEqual({ width: 1200, height: 630, solid: true });
  }
});
