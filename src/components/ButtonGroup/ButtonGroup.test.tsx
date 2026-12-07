import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from '../Button/Button';
import { ButtonGroup, ButtonToolbar } from './ButtonGroup';
import { ToggleButton } from './ToggleButton';

const radii = (el: Element) => {
  const s = getComputedStyle(el);
  return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius];
};

describe('ButtonGroup', () => {
  test('is a named group whose buttons join (inner corners square, 1px overlap)', async () => {
    const screen = await render(
      <ButtonGroup aria-label="Alignment">
        <Button label="Left" appearance="outline" />
        <Button label="Middle" appearance="outline" />
        <Button label="Right" appearance="outline" />
      </ButtonGroup>
    );
    const [left, middle, right] = screen.getByRole('button').elements();

    await expect.element(screen.getByRole('group', { name: 'Alignment' })).toBeVisible();
    expect(radii(left)).toEqual(['8px', '0px', '8px']);
    expect(radii(middle)).toEqual(['0px', '0px', '0px']);
    expect(radii(right)).toEqual(['0px', '8px', '0px']);
    expect(getComputedStyle(middle).marginLeft).toBe('-1px');
  });

  test('vertical groups stack and join top/bottom', async () => {
    const screen = await render(
      <ButtonGroup aria-label="Stack" vertical>
        <Button label="One" />
        <Button label="Two" />
      </ButtonGroup>
    );
    const [one, two] = screen.getByRole('button').elements();

    expect(two.getBoundingClientRect().top).toBeGreaterThan(one.getBoundingClientRect().top);
    expect(getComputedStyle(two).marginTop).toBe('-1px');
    expect(getComputedStyle(one).borderBottomLeftRadius).toBe('0px');
  });

  test('size applies to every button', async () => {
    const screen = await render(
      <ButtonGroup aria-label="Small" size="small">
        <Button label="A" />
        <Button label="B" />
      </ButtonGroup>
    );
    for (const button of screen.getByRole('button').elements()) expect(getComputedStyle(button).minHeight).toBe('32px');
  });

  test('divider draws a line between buttons', async () => {
    const screen = await render(
      <ButtonGroup aria-label="Divided" divider>
        <Button label="A" />
        <Button label="B" />
      </ButtonGroup>
    );
    const [a, b] = screen.getByRole('button').elements();

    expect(getComputedStyle(b, '::before').content).toBe('""');
    expect(getComputedStyle(a, '::before').content).toBe('none');
  });

  test('the focused button is raised above its neighbours', async () => {
    const screen = await render(
      <ButtonGroup aria-label="G">
        <Button label="A" />
        <Button label="B" />
      </ButtonGroup>
    );
    await userEvent.tab();
    expect(getComputedStyle(screen.getByRole('button', { name: 'A' }).element()).zIndex).toBe('3');
  });
});

describe('ButtonToolbar', () => {
  test('is a named toolbar of groups', async () => {
    const screen = await render(
      <ButtonToolbar aria-label="Formatting">
        <ButtonGroup aria-label="Style">
          <Button label="B" />
        </ButtonGroup>
        <ButtonGroup aria-label="Align">
          <Button label="L" />
        </ButtonGroup>
      </ButtonToolbar>
    );

    await expect.element(screen.getByRole('toolbar', { name: 'Formatting' })).toBeVisible();
    expect(screen.getByRole('group').elements()).toHaveLength(2);
  });
});

describe('ToggleButton', () => {
  test('checkbox toggles look like buttons and toggle on click', async () => {
    const screen = await render(<ToggleButton label="Bold" />);
    const box = screen.getByRole('checkbox', { name: 'Bold' });

    await screen.getByText('Bold').click();
    await expect.element(box).toBeChecked();
  });

  test('radio toggles in a group: one checked at a time, with keyboard focus ring', async () => {
    const screen = await render(
      <ButtonGroup aria-label="View">
        <ToggleButton type="radio" name="view" label="List" defaultChecked />
        <ToggleButton type="radio" name="view" label="Grid" />
      </ButtonGroup>
    );

    await screen.getByText('Grid').click();
    await expect.element(screen.getByRole('radio', { name: 'Grid' })).toBeChecked();
    await expect.element(screen.getByRole('radio', { name: 'List' })).not.toBeChecked();

    await userEvent.keyboard('{ArrowLeft}');
    const label = screen.getByText('List').element();
    expect(getComputedStyle(label).outlineStyle).toBe('solid');
  });

  test('checked toggles take the solid color', async () => {
    const screen = await render(<ToggleButton label="On" defaultChecked />);
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-blue-600)';
    document.body.append(probe);

    await expect.poll(() => getComputedStyle(screen.getByText('On').element()).backgroundColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  });

  test('disabled', async () => {
    const screen = await render(<ToggleButton label="Off" disabled />);
    await expect.element(screen.getByRole('checkbox')).toBeDisabled();
  });
});
