import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { placeholderImage } from '../../docs/utils/placeholder';
import { Image } from './Image';

const src = placeholderImage(1600, 400);

describe('Image', () => {
  test('renders an img with its alternative text', async () => {
    const screen = await render(<Image src={src} alt="Mountains at dawn" />);

    await expect.element(screen.getByRole('img', { name: 'Mountains at dawn' })).toBeVisible();
  });

  test('decorative images (alt="") are hidden from assistive technology', async () => {
    const screen = await render(<Image src={src} alt="" />);

    const img = screen.container.querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('');
    await expect.element(screen.getByRole('img')).not.toBeInTheDocument();
  });

  test('passes width, height and loading through', async () => {
    const screen = await render(<Image src={src} alt="x" width={1600} height={400} loading="lazy" />);
    const img = screen.container.querySelector('img')!;

    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('400');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  test('images are fluid: they scale down to the parent width and keep their aspect ratio', async () => {
    const screen = await render(
      <div style={{ width: 400 }}>
        <Image src={src} alt="x" width={1600} height={400} />
      </div>
    );
    const img = screen.container.querySelector('img')!;

    await expect.poll(() => img.getBoundingClientRect().width).toBe(400);
    expect(img.getBoundingClientRect().height).toBeCloseTo(100, 0);
  });

  test('images never grow above their own size', async () => {
    const screen = await render(
      <div style={{ width: 800 }}>
        <Image src={src} alt="x" width={400} height={100} />
      </div>
    );

    expect(screen.container.querySelector('img')!.getBoundingClientRect().width).toBe(400);
  });

  test('thumbnails get a padded, bordered, rounded frame', async () => {
    const screen = await render(
      <div style={{ width: 300 }}>
        <Image src={src} alt="x" width={1600} height={400} thumbnail />
      </div>
    );
    const style = getComputedStyle(screen.container.querySelector('img')!);

    expect(style.paddingTop).toBe('4px');
    expect(style.borderTopWidth).toBe('1px');
    expect(style.borderTopLeftRadius).toBe('8px');
    expect(style.boxShadow).not.toBe('none');
    expect(style.maxWidth).toBe('100%');
  });

  test('rounded images get rounded corners', async () => {
    const screen = await render(<Image src={src} alt="x" rounded />);

    expect(getComputedStyle(screen.container.querySelector('img')!).borderTopLeftRadius).toBe('8px');
  });
});
