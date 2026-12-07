import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { ButtonClose } from './ButtonClose';

describe('ButtonClose', () => {
  test('uses "Close" as the default accessible name', async () => {
    const screen = await render(<ButtonClose />);

    await expect.element(screen.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  test('uses a custom label as the accessible name', async () => {
    const screen = await render(<ButtonClose label="Dismiss notification" />);

    await expect
      .element(screen.getByRole('button', { name: 'Dismiss notification' }))
      .toBeVisible();
  });

  test('hides the decorative icon from assistive technology', async () => {
    const screen = await render(<ButtonClose />);

    const svg = screen.getByRole('button', { name: 'Close' }).element().querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });

  test('calls onClick once when clicked', async () => {
    const onClick = vi.fn();
    const screen = await render(<ButtonClose onClick={onClick} />);

    await screen.getByRole('button', { name: 'Close' }).click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('is reachable with Tab and activated with Enter', async () => {
    const onClick = vi.fn();
    const screen = await render(<ButtonClose onClick={onClick} />);

    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('disabled', async () => {
    const onClick = vi.fn();
    const screen = await render(<ButtonClose disabled onClick={onClick} />);

    await expect.element(screen.getByRole('button', { name: 'Close' })).toBeDisabled();
  });

  test('the icon inherits the surrounding text color', async () => {
    const screen = await render(
      <div style={{ color: 'rgb(200, 0, 0)' }}>
        <ButtonClose />
      </div>
    );
    expect(getComputedStyle(screen.getByRole('button').element()).color).toBe('rgb(200, 0, 0)');
  });
});
