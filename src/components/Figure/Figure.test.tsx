import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { placeholderImage } from '../../docs/utils/placeholder';
import { Figure } from './Figure';

const src = placeholderImage(400, 300);

describe('Figure', () => {
  test('renders a figure whose accessible name is its caption, with the image inside', async () => {
    const screen = await render(<Figure src={src} alt="A mountain lake" caption="Lake Louise, 2024" />);

    const figure = screen.getByRole('figure', { name: 'Lake Louise, 2024' });
    await expect.element(figure).toBeVisible();
    await expect.element(figure.getByRole('img', { name: 'A mountain lake' })).toBeVisible();
  });

  test('the caption comes after the image', async () => {
    const screen = await render(<Figure src={src} alt="x" caption="Caption" />);
    const children = [...screen.container.querySelector('figure')!.children].map((el) => el.tagName);

    expect(children).toEqual(['IMG', 'FIGCAPTION']);
  });

  test('accepts rich caption content', async () => {
    const screen = await render(
      <Figure
        src={src}
        alt="x"
        caption={
          <>
            Photo by <a href="/credits">Ana</a>
          </>
        }
      />
    );

    await expect.element(screen.getByRole('link', { name: 'Ana' })).toHaveAttribute('href', '/credits');
  });

  test.each([
    ['start', 'start'],
    ['center', 'center'],
    ['end', 'end']
  ] as const)('aligns the caption %s', async (captionAlign, textAlign) => {
    const screen = await render(<Figure src={src} alt="x" caption="Caption" captionAlign={captionAlign} />);

    expect(getComputedStyle(screen.container.querySelector('figcaption')!).textAlign).toBe(textAlign);
  });

  test('the image scales down with the container and keeps its aspect ratio', async () => {
    const screen = await render(
      <div style={{ width: 200 }}>
        <Figure src={src} alt="x" caption="Caption" width={400} height={300} />
      </div>
    );
    const img = screen.container.querySelector('img')!;

    await expect.poll(() => img.getBoundingClientRect().width).toBe(200);
    expect(img.getBoundingClientRect().height).toBeCloseTo(150, 0);
  });

  test('rounded rounds the image corners', async () => {
    const screen = await render(<Figure src={src} alt="x" caption="Caption" rounded />);

    expect(getComputedStyle(screen.container.querySelector('img')!).borderTopLeftRadius).toBe('8px');
  });
});
