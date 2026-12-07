import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Input } from './Input';

const style = (el: Element) => getComputedStyle(el);

describe('Input', () => {
  test('renders a text input that accepts typing', async () => {
    const onChange = vi.fn();
    const screen = await render(<Input aria-label="Name" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Name' });

    await input.fill('Ana');

    await expect.element(input).toHaveValue('Ana');
    expect(onChange).toHaveBeenCalled();
  });

  test.each([
    ['small', '32px', '14px'],
    ['medium', '38px', '16px'],
    ['large', '44px', '16px']
  ] as const)('%s size has Bootstrap metrics (min-height %s, font %s)', async (size, minHeight, fontSize) => {
    const screen = await render(<Input aria-label="x" size={size} />);
    const s = style(screen.getByRole('textbox').element());

    expect(s.minHeight).toBe(minHeight);
    expect(s.fontSize).toBe(fontSize);
  });

  test('has a visible focus ring on keyboard focus', async () => {
    const screen = await render(<Input aria-label="Name" />);
    await userEvent.tab();
    const s = style(screen.getByRole('textbox').element());

    expect(s.outlineStyle).toBe('solid');
    expect(s.outlineWidth).toBe('2px');
  });

  test('invalid sets aria-invalid and a danger border', async () => {
    const screen = await render(<Input aria-label="Email" invalid />);
    const input = screen.getByRole('textbox');

    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-danger-border)';
    document.body.append(probe);
    expect(style(input.element()).borderTopColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  });

  test('disabled and read-only states', async () => {
    const screen = await render(
      <div>
        <Input aria-label="Disabled" disabled />
        <Input aria-label="Readonly" readOnly defaultValue="Read only" />
      </div>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
    await expect.element(screen.getByRole('textbox', { name: 'Readonly' })).toHaveAttribute('readonly');
  });

  test('plaintext is read-only and has no frame', async () => {
    const screen = await render(<Input aria-label="Email" plaintext defaultValue="email@example.com" />);
    const input = screen.getByRole('textbox');

    await expect.element(input).toHaveAttribute('readonly');
    expect(style(input.element()).borderLeftWidth).toBe('0px');
    expect(style(input.element()).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  test('adornments render inside the frame and a click on the frame focuses the input', async () => {
    const screen = await render(<Input aria-label="Search" type="search" startAdornment={<span>🔍</span>} endAdornment="kg" />);
    const input = screen.getByRole('searchbox', { name: 'Search' });
    const frame = input.element().closest('label')!;

    expect(frame.textContent).toContain('kg');
    expect(style(frame).borderTopWidth).toBe('1px');
    expect(style(input.element()).borderTopWidth).toBe('0px');

    await userEvent.click(frame.querySelector('span')!);
    await expect.element(input).toHaveFocus();
  });

  test('caret adds the dropdown arrow for datalist inputs', async () => {
    const screen = await render(
      <div>
        <Input aria-label="City" caret list="cities" />
        <datalist id="cities">
          <option value="Lima" />
        </datalist>
      </div>
    );

    expect(style(screen.getByRole('combobox').element()).backgroundImage).toContain('data:image/svg+xml');
  });

  test('file and color inputs get their Bootstrap treatment', async () => {
    const screen = await render(
      <div>
        <Input aria-label="Upload" type="file" />
        <Input aria-label="Color" type="color" defaultValue="#336699" />
      </div>
    );
    const color = screen.container.querySelector('input[type=color]')!;

    expect(style(color).width).toBe('38px');
    expect(screen.container.querySelector('input[type=file]')).not.toBeNull();
  });

  test('forwards its ref to the input element', async () => {
    let element: HTMLInputElement | null = null;
    await render(<Input aria-label="x" ref={(el) => { element = el; }} />);

    expect(element).toBeInstanceOf(HTMLInputElement);
  });
});
