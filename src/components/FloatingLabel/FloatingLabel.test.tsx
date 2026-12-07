import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { Textarea } from '../Textarea/Textarea';
import { FloatingLabel } from './FloatingLabel';

const scale = (label: Element) => getComputedStyle(label).scale;
const label = (root: Element) => root.querySelector('label')!;

describe('FloatingLabel', () => {
  test('labels the control', async () => {
    const screen = await render(
      <FloatingLabel label="Email address">
        <Input type="email" />
      </FloatingLabel>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Email address' })).toBeVisible();
  });

  test('the label sits inside the empty control and floats up on focus and when filled', async () => {
    const screen = await render(
      <FloatingLabel label="Email">
        <Input type="email" />
      </FloatingLabel>
    );
    const input = screen.getByRole('textbox');
    expect(scale(label(screen.container))).toBe('none');

    await input.click();
    await expect.poll(() => scale(label(screen.container))).toBe('0.85');

    await input.fill('a@b.co');
    (input.element() as HTMLInputElement).blur();
    await expect.poll(() => scale(label(screen.container))).toBe('0.85');
  });

  test('the control is taller and makes room for the floated label', async () => {
    const screen = await render(
      <FloatingLabel label="Email">
        <Input type="email" defaultValue="a@b.co" />
      </FloatingLabel>
    );
    const s = getComputedStyle(screen.getByRole('textbox').element());

    expect(s.height).toBe('62px');
    expect(s.paddingTop).toBe('26px');
  });

  test('selects are always floated', async () => {
    const screen = await render(
      <FloatingLabel label="Country">
        <Select>
          <option>Peru</option>
        </Select>
      </FloatingLabel>
    );

    await expect.poll(() => scale(label(screen.container))).toBe('0.85');
    await expect.element(screen.getByRole('combobox', { name: 'Country' })).toBeVisible();
  });

  test('alwaysFloat keeps the label up on an empty control', async () => {
    const screen = await render(
      <FloatingLabel label="Name" alwaysFloat>
        <Input placeholder="Your full name" />
      </FloatingLabel>
    );

    expect(scale(label(screen.container))).toBe('0.85');
  });

  test('textareas', async () => {
    const screen = await render(
      <FloatingLabel label="Comments">
        <Textarea />
      </FloatingLabel>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Comments' })).toBeVisible();
  });

  test('disabled dims the label', async () => {
    const screen = await render(
      <FloatingLabel label="Locked">
        <Input disabled />
      </FloatingLabel>
    );
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-fg-3)';
    document.body.append(probe);

    expect(getComputedStyle(label(screen.container)).color).toBe(getComputedStyle(probe).color);
    probe.remove();
  });
});
