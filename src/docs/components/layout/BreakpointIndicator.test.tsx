import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { BreakpointIndicator } from './BreakpointIndicator';

const visibleTiers = (root: Element) =>
  [...root.querySelectorAll('[data-tier]')]
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => el.getAttribute('data-tier'));

afterAll(() => page.viewport(1280, 800));

describe('BreakpointIndicator', () => {
  test.each([
    [400, 'xs'],
    [575, 'xs'],
    [576, 'sm'],
    [767, 'sm'],
    [768, 'md'],
    [1024, 'lg'],
    [1280, 'xl'],
    [1536, '2xl']
  ])('at %ipx shows exactly the %s tier', async (width, tier) => {
    await page.viewport(width, 800);
    const screen = await render(<BreakpointIndicator />);

    await expect.poll(() => visibleTiers(screen.container)).toEqual([tier]);
  });
});
