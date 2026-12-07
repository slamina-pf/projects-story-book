import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { ContainerDemo } from './ContainerDemo';

afterAll(() => page.viewport(1280, 800));

describe('ContainerDemo', () => {
  test('shows the live width and max-width of the container', async () => {
    await page.viewport(1100, 800);
    const screen = await render(<ContainerDemo className="container" bootstrap=".container" />);

    await expect.element(screen.getByTestId('container-size')).toMatchTextContent('width 960px · max-width 960px');
  });

  test('updates when the viewport crosses a breakpoint', async () => {
    await page.viewport(800, 800);
    const screen = await render(<ContainerDemo className="container" bootstrap=".container" />);
    await expect.element(screen.getByTestId('container-size')).toMatchTextContent('max-width 720px');

    await page.viewport(1300, 800);
    await expect.element(screen.getByTestId('container-size')).toMatchTextContent('max-width 1200px');
  });

  test('labels the Tailwind classes and the Bootstrap class they replace', async () => {
    const screen = await render(<ContainerDemo className="w-full px-3" bootstrap=".container-fluid" />);

    await expect.element(screen.getByText('w-full px-3', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('.container-fluid', { exact: true })).toBeVisible();
  });
});
