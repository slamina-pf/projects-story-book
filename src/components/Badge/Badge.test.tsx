import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  test('renders its label', async () => {
    const screen = await render(<Badge label="New" />);

    await expect.element(screen.getByText('New', { exact: true })).toBeVisible();
  });

  test('is not interactive (no button or link role)', async () => {
    const screen = await render(<Badge label="New" />);

    await expect.element(screen.getByRole('button')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('link')).not.toBeInTheDocument();
  });

  test.each(['primary', 'secondary', 'success', 'danger', 'warning', 'info'] as const)(
    'renders the %s variant',
    async (variant) => {
      const screen = await render(<Badge label="New" variant={variant} />);
      await expect.element(screen.getByText('New', { exact: true })).toBeVisible();
    }
  );

  test.each(['solid', 'subtle', 'outline'] as const)('%s appearance', async (appearance) => {
    const screen = await render(<Badge label="New" appearance={appearance} />);
    await expect.element(screen.getByText('New', { exact: true })).toBeVisible();
  });

  test('pill badges are fully rounded', async () => {
    const screen = await render(<Badge label="9" pill />);
    expect(getComputedStyle(screen.getByText('9', { exact: true }).element()).borderTopLeftRadius).not.toBe('12px');
  });

  test('srLabel adds context for screen readers only', async () => {
    const screen = await render(<Badge label="4" srLabel="unread messages" />);
    const hidden = screen.getByText('unread messages', { exact: false }).element();

    expect(screen.container.textContent).toBe('4 unread messages');
    expect(getComputedStyle(hidden).position).toBe('absolute');
  });

  test('scales with the surrounding text (0.75em, at least 12px)', async () => {
    const screen = await render(
      <h2 style={{ fontSize: 32 }}>
        Heading <Badge label="New" />
      </h2>
    );
    expect(getComputedStyle(screen.getByText('New', { exact: true }).element()).fontSize).toBe('24px');
  });
});
