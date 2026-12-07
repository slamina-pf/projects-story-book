import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { FormGroup } from '../FormField/FormField';
import { Radio } from './Radio';

const css = (color: string) => {
  const probe = document.createElement('span');
  probe.style.color = color;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

const group = (
  <FormGroup legend="Plan">
    <Radio name="plan" value="basic" label="Basic" />
    <Radio name="plan" value="pro" label="Pro" />
    <Radio name="plan" value="team" label="Team" />
  </FormGroup>
);

describe('Radio', () => {
  test('only one radio in a group can be checked', async () => {
    const screen = await render(group);

    await screen.getByRole('radio', { name: 'Basic' }).click();
    await screen.getByText('Pro').click();

    await expect.element(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    await expect.element(screen.getByRole('radio', { name: 'Basic' })).not.toBeChecked();
  });

  test('arrow keys move the selection within the group', async () => {
    const screen = await render(group);

    await screen.getByRole('radio', { name: 'Basic' }).click();
    await userEvent.keyboard('{ArrowDown}');

    await expect.element(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    await expect.element(screen.getByRole('radio', { name: 'Pro' })).toHaveFocus();
  });

  test('checked: theme fill with a dot in the contrast color', async () => {
    const screen = await render(<Radio name="x" label="x" defaultChecked variant="warning" />);
    const radio = screen.getByRole('radio').element();

    expect(getComputedStyle(radio).backgroundColor).toBe(css('var(--color-warning)'));
    expect(getComputedStyle(radio, '::before').backgroundColor).toBe(css('var(--color-warning-contrast)'));
    expect(getComputedStyle(radio, '::before').opacity).toBe('1');
  });

  test('is a circle, with a description', async () => {
    const screen = await render(<Radio name="x" label="Express" description="1–2 days" />);
    const radio = screen.getByRole('radio');

    expect(getComputedStyle(radio.element()).borderTopLeftRadius).not.toBe('0px');
    await expect.element(radio).toHaveAccessibleDescription('1–2 days');
  });

  test('disabled', async () => {
    const screen = await render(<Radio name="x" label="Off" disabled />);

    await expect.element(screen.getByRole('radio')).toBeDisabled();
    expect(getComputedStyle(screen.getByText('Off').element()).color).toBe(css('var(--color-fg-3)'));
  });

  test.each([
    ['small', '16px'],
    ['medium', '20px'],
    ['large', '24px']
  ] as const)('%s size', async (size, width) => {
    const screen = await render(<Radio name="x" label="x" size={size} />);

    expect(getComputedStyle(screen.getByRole('radio').element()).width).toBe(width);
  });

  test('card layout makes the whole card clickable', async () => {
    const screen = await render(<Radio name="x" label="Pro" description="All features" card />);

    const card = screen.getByRole('radio').element().parentElement!;
    await userEvent.click(card, { position: { x: card.clientWidth - 8, y: card.clientHeight - 8 } });
    await expect.element(screen.getByRole('radio')).toBeChecked();
  });
});
