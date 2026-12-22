import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { Avatar } from './Avatar';
import { initialsOf } from './initials';

const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><rect width="4" height="4" fill="#123"/></svg>')}`;

describe('Avatar', () => {
  test.each([
    ['Sofía Pérez', 'SP'],
    ['  leo  ', 'L'],
    ['ana maría de la luz', 'AL'],
    ['élodie', 'É'],
    ['', '?']
  ])('initials of %j are %j', (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });

  test('shows the initials as an image named after the person', async () => {
    const screen = await render(<Avatar name="Sofía Pérez" />);
    await expect.element(screen.getByRole('img', { name: 'Sofía Pérez' })).toHaveTextContent('SP');
  });

  test('shows the picture with the name as alt text', async () => {
    const screen = await render(<Avatar name="Sofía" src={picture} />);
    await expect.element(screen.getByRole('img', { name: 'Sofía' })).toHaveAttribute('src', picture);
  });

  test('falls back to the initials when the picture fails to load', async () => {
    const screen = await render(<Avatar name="Leo" src="data:image/png;base64,broken" />);
    await expect.element(screen.getByRole('img', { name: 'Leo' })).toHaveTextContent('L');
    await expect.element(screen.getByRole('img', { name: 'Leo' })).not.toHaveAttribute('src');
  });

  test('is hidden from assistive technology when decorative', async () => {
    const screen = await render(
      <div data-testid="wrap">
        <Avatar name="Leo" decorative />
        <Avatar name="Ana" src={picture} decorative />
      </div>
    );
    await expect.element(screen.getByTestId('wrap')).toHaveTextContent('L');
    await expect.element(screen.getByRole('img')).not.toBeInTheDocument();
  });

  test.each([
    ['small', 'size-8'],
    ['xlarge', 'size-24']
  ] as const)('size %s uses %s', async (size, cls) => {
    const screen = await render(<Avatar name="Leo" size={size} />);
    await expect.element(screen.getByRole('img', { name: 'Leo' })).toHaveClass(cls);
  });
});
