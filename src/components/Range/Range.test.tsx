import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { FormField } from '../FormField/FormField';
import { Range } from './Range';

const fill = (root: Element) => getComputedStyle(root.querySelector('input[type=range]')!.parentElement!).getPropertyValue('--range-fill').trim();

describe('Range', () => {
  test('renders a labelled slider, defaulting to the middle', async () => {
    const screen = await render(
      <FormField label="Volume">
        <Range />
      </FormField>
    );
    const slider = screen.getByRole('slider', { name: 'Volume' });

    await expect.element(slider).toHaveValue('50');
    expect(fill(screen.container)).toBe('0.5');
  });

  test('arrow keys change the value; the fill follows and onChange gets a number', async () => {
    const onChange = vi.fn();
    const screen = await render(<Range aria-label="x" min={0} max={10} defaultValue={5} onChange={onChange} />);

    await screen.getByRole('slider').click();
    await userEvent.keyboard('{ArrowRight}');

    await expect.element(screen.getByRole('slider')).toHaveValue('6');
    expect(onChange).toHaveBeenLastCalledWith(6, expect.anything());
    expect(fill(screen.container)).toBe('0.6');
  });

  test('can be controlled', async () => {
    const Controlled = () => {
      const [value, setValue] = useState(20);
      return (
        <>
          <Range aria-label="x" value={value} onChange={setValue} />
          <span data-testid="out">{value}</span>
        </>
      );
    };
    const screen = await render(<Controlled />);

    await screen.getByRole('slider').click();
    await userEvent.keyboard('{ArrowLeft}');

    await expect.element(screen.getByTestId('out')).toMatchTextContent('49');
  });

  test('showValue shows the formatted value in a bubble, and screen readers get the same text', async () => {
    const screen = await render(<Range aria-label="Price" min={0} max={100} defaultValue={25} showValue formatValue={(v) => `$${v}`} />);

    expect(screen.container.querySelector('output')!.textContent).toBe('$25');
    await expect.element(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '$25');
  });

  test('ticks: marks at each value with optional labels, linked with a datalist', async () => {
    const screen = await render(<Range aria-label="x" min={0} max={100} ticks={[0, { value: 50, label: 'Half' }, 100]} />);
    const listId = screen.getByRole('slider').element().getAttribute('list')!;

    expect(document.getElementById(listId)!.querySelectorAll('option')).toHaveLength(3);
    expect(screen.container.querySelectorAll('[data-tick]')).toHaveLength(3);
    expect(screen.container.textContent).toContain('Half');
  });

  test('min, max and step are respected', async () => {
    const screen = await render(<Range aria-label="x" min={0} max={5} step={0.5} defaultValue={5} />);
    const slider = screen.getByRole('slider');

    await slider.click();
    await userEvent.keyboard('{End}');
    await expect.element(slider).toHaveValue('5');
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(slider).toHaveValue('4.5');
  });

  test('disabled', async () => {
    const screen = await render(<Range aria-label="x" disabled />);

    await expect.element(screen.getByRole('slider')).toBeDisabled();
  });
});
