import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Switch } from './Switch';

const css = (color: string) => {
  const probe = document.createElement('span');
  probe.style.color = color;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

const track = (input: Element) => input.parentElement!;
const thumbStart = (input: Element) => parseFloat(getComputedStyle(track(input), '::before').insetInlineStart);

describe('Switch', () => {
  test('is a labelled switch that toggles on click', async () => {
    const onChange = vi.fn();
    const screen = await render(<Switch label="Wi-Fi" onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Wi-Fi' });

    await sw.click();

    await expect.element(sw).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('toggles with Space, and the track shows the focus ring', async () => {
    const screen = await render(<Switch label="Wi-Fi" />);
    const sw = screen.getByRole('switch');

    await userEvent.tab();
    expect(getComputedStyle(track(sw.element())).outlineStyle).toBe('solid');
    await userEvent.keyboard(' ');
    await expect.element(sw).toBeChecked();
  });

  test('the thumb slides to the end and the track fills with the theme color when on', async () => {
    const screen = await render(<Switch label="x" variant="success" />);
    const input = screen.getByRole('switch').element();
    const off = thumbStart(input);

    await screen.getByRole('switch').click();

    await expect.poll(() => thumbStart(input)).toBeGreaterThan(off);
    await expect.poll(() => getComputedStyle(track(input)).backgroundColor).toBe(css('var(--color-success)'));
  });

  test.each([
    ['small', 16, 28],
    ['medium', 20, 35],
    ['large', 24, 42]
  ] as const)('%s size: %ipx high, %ipx wide (×1.75)', async (size, height, width) => {
    const screen = await render(<Switch label="x" size={size} />);
    const s = getComputedStyle(track(screen.getByRole('switch').element()));

    expect(parseFloat(s.height)).toBe(height);
    expect(parseFloat(s.width)).toBe(width);
  });

  test('description and disabled state', async () => {
    const screen = await render(<Switch label="Bluetooth" description="Unavailable in flight mode" disabled />);
    const sw = screen.getByRole('switch');

    await expect.element(sw).toBeDisabled();
    await expect.element(sw).toHaveAccessibleDescription('Unavailable in flight mode');
    expect(getComputedStyle(screen.getByText('Bluetooth').element()).color).toBe(css('var(--color-fg-3)'));
  });

  test('invalid', async () => {
    const screen = await render(<Switch label="Terms" invalid />);

    await expect.element(screen.getByRole('switch')).toHaveAttribute('aria-invalid', 'true');
  });
});
