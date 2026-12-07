import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { FormField } from '../FormField/FormField';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { InputGroup } from './InputGroup';
import { InputGroupButton } from './InputGroupButton';
import { InputGroupText } from './InputGroupText';

const radius = (el: Element) => {
  const s = getComputedStyle(el);
  return [s.borderTopLeftRadius, s.borderTopRightRadius];
};

describe('InputGroup', () => {
  test('joins addon and control: inner corners square, outer corners rounded, borders overlapped', async () => {
    const screen = await render(
      <InputGroup aria-label="Username">
        <InputGroupText>@</InputGroupText>
        <Input aria-label="Username" />
        <InputGroupText>.com</InputGroupText>
      </InputGroup>
    );
    const [first, input, last] = [...screen.getByRole('group').element().children];

    expect(radius(first)).toEqual(['8px', '0px']);
    expect(radius(input)).toEqual(['0px', '0px']);
    expect(radius(last)).toEqual(['0px', '8px']);
    expect(getComputedStyle(input).marginLeft).toBe('-1px');
  });

  test('the control grows to fill the group, addons keep their size', async () => {
    const screen = await render(
      <div style={{ width: 400 }}>
        <InputGroup>
          <InputGroupText>$</InputGroupText>
          <Input aria-label="Amount" />
        </InputGroup>
      </div>
    );
    const [addon, input] = [...screen.getByRole('group').element().children];

    expect(addon.getBoundingClientRect().width).toBeLessThan(60);
    expect(input.getBoundingClientRect().width).toBeGreaterThan(300);
  });

  test('size applies to every control and addon', async () => {
    const screen = await render(
      <InputGroup size="large">
        <InputGroupText>@</InputGroupText>
        <Input aria-label="x" />
      </InputGroup>
    );
    const [addon, input] = [...screen.getByRole('group').element().children];

    expect(getComputedStyle(addon).minHeight).toBe('44px');
    expect(getComputedStyle(input).minHeight).toBe('44px');
  });

  test('buttons and selects join the group; the button is clickable', async () => {
    const onClick = vi.fn();
    const screen = await render(
      <InputGroup>
        <Select aria-label="Type">
          <option>All</option>
        </Select>
        <Input aria-label="Search" />
        <InputGroupButton label="Go" variant="primary" onClick={onClick} />
      </InputGroup>
    );

    await screen.getByRole('button', { name: 'Go' }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(radius(screen.getByRole('button').element())).toEqual(['0px', '8px']);
  });

  test('the focused control is raised above its neighbours so its focus ring shows', async () => {
    const screen = await render(
      <InputGroup>
        <InputGroupText>@</InputGroupText>
        <Input aria-label="x" />
      </InputGroup>
    );

    await screen.getByRole('textbox').click();
    expect(getComputedStyle(screen.getByRole('textbox').element()).zIndex).toBe('5');
  });

  test('works inside a FormField: the label names the control', async () => {
    const screen = await render(
      <FormField label="Website">
        <InputGroup>
          <InputGroupText>https://</InputGroupText>
          <Input />
        </InputGroup>
      </FormField>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Website' })).toBeVisible();
  });

  test('InputGroupButton is keyboard operable', async () => {
    const onClick = vi.fn();
    const screen = await render(
      <InputGroup>
        <Input aria-label="x" />
        <InputGroupButton label="Copy" onClick={onClick} />
      </InputGroup>
    );

    await userEvent.tab();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the secondary button is outlined with the secondary theme border', async () => {
    const screen = await render(
      <InputGroup>
        <Input aria-label="x" />
        <InputGroupButton label="Search" />
      </InputGroup>
    );
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-secondary-border)';
    document.body.append(probe);

    expect(getComputedStyle(screen.getByRole('button').element()).borderTopColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  });
});
