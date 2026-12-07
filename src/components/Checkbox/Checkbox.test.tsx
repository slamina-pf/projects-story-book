import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Checkbox } from './Checkbox';

const css = (color: string) => {
  const probe = document.createElement('span');
  probe.style.color = color;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

describe('Checkbox', () => {
  test('renders a labelled checkbox that toggles on click and on the label', async () => {
    const onChange = vi.fn();
    const screen = await render(<Checkbox label="Remember me" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Remember me' });

    await box.click();
    await expect.element(box).toBeChecked();
    await screen.getByText('Remember me').click();
    await expect.element(box).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test('toggles with the Space key and shows a focus ring', async () => {
    const screen = await render(<Checkbox label="Accept" />);
    const box = screen.getByRole('checkbox');

    await userEvent.tab();
    expect(getComputedStyle(box.element()).outlineStyle).toBe('solid');
    await userEvent.keyboard(' ');
    await expect.element(box).toBeChecked();
  });

  test('checked: theme fill and a visible check mark', async () => {
    const screen = await render(<Checkbox label="x" defaultChecked variant="success" />);
    const box = screen.getByRole('checkbox').element();

    expect(getComputedStyle(box).backgroundColor).toBe(css('var(--color-success)'));
    expect(getComputedStyle(box, '::before').opacity).toBe('1');
  });

  test('indeterminate is announced as mixed and shows the dash', async () => {
    const screen = await render(<Checkbox label="Select all" indeterminate />);
    const box = screen.getByRole('checkbox', { name: 'Select all' });

    await expect.element(box).toBePartiallyChecked();
    expect(getComputedStyle(box.element(), '::before').maskImage).toContain('M6 10h8');
  });

  test('description describes the checkbox', async () => {
    const screen = await render(<Checkbox label="Newsletter" description="One email a month." />);

    await expect.element(screen.getByRole('checkbox')).toHaveAccessibleDescription('One email a month.');
  });

  test('disabled: not toggleable, label dimmed', async () => {
    const screen = await render(<Checkbox label="Off" disabled />);

    await expect.element(screen.getByRole('checkbox')).toBeDisabled();
    expect(getComputedStyle(screen.getByText('Off').element()).color).toBe(css('var(--color-fg-3)'));
  });

  test.each([
    ['small', '16px', '14px'],
    ['medium', '20px', '16px'],
    ['large', '24px', undefined]
  ] as const)('%s size: %s box', async (size, box, font) => {
    const screen = await render(<Checkbox label="x" size={size} />);

    expect(getComputedStyle(screen.getByRole('checkbox').element()).width).toBe(box);
    if (font) expect(getComputedStyle(screen.getByText('x').element()).fontSize).toBe(font);
  });

  test('invalid marks it with aria-invalid and a danger label', async () => {
    const screen = await render(<Checkbox label="Terms" invalid />);

    await expect.element(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
    expect(getComputedStyle(screen.getByText('Terms').element()).color).toBe(css('var(--color-danger-fg)'));
  });

  test('card: clicking anywhere on the card toggles it, and the card is tinted when checked', async () => {
    const screen = await render(<Checkbox label="Pro plan" description="Everything included" card />);
    const card = screen.getByRole('checkbox').element().parentElement!;

    await userEvent.click(card, { position: { x: card.clientWidth - 8, y: card.clientHeight - 8 } });
    await expect.element(screen.getByRole('checkbox')).toBeChecked();
    await expect.poll(() => getComputedStyle(card).backgroundColor).toBe(css('var(--color-surface-1)'));
  });
});
