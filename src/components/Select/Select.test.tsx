import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { FormField } from '../FormField/FormField';
import { Select } from './Select';

const options = (
  <>
    <option value="">Choose…</option>
    <option value="1">One</option>
    <option value="2">Two</option>
  </>
);

describe('Select', () => {
  test('renders a select with its options and changes value', async () => {
    const onChange = vi.fn();
    const screen = await render(
      <Select aria-label="Number" onChange={onChange}>
        {options}
      </Select>
    );
    const select = screen.getByRole('combobox', { name: 'Number' });

    await select.selectOptions('Two');

    await expect.element(select).toHaveValue('2');
    expect(onChange).toHaveBeenCalled();
  });

  test('shows the chevron and leaves room for it', async () => {
    const screen = await render(<Select aria-label="x">{options}</Select>);
    const s = getComputedStyle(screen.getByRole('combobox').element());

    expect(s.backgroundImage).toContain('data:image/svg+xml');
    expect(s.paddingRight).toBe('36px');
  });

  test('multiple and list-box selects have no chevron', async () => {
    const screen = await render(
      <div>
        <Select aria-label="Multi" multiple>
          {options}
        </Select>
        <Select aria-label="Rows" visibleRows={3}>
          {options}
        </Select>
      </div>
    );
    const [multi, rows] = screen.getByRole('listbox').elements();

    expect(getComputedStyle(multi).backgroundImage).toBe('none');
    expect(rows.getAttribute('size')).toBe('3');
    expect(getComputedStyle(rows).backgroundImage).toBe('none');
  });

  test('is wired up by FormField', async () => {
    const screen = await render(
      <FormField label="Country" description="Where you live.">
        <Select>{options}</Select>
      </FormField>
    );

    await expect.element(screen.getByRole('combobox', { name: 'Country' })).toHaveAccessibleDescription('Where you live.');
  });

  test('sizes', async () => {
    const screen = await render(
      <Select aria-label="x" size="small">
        {options}
      </Select>
    );

    expect(getComputedStyle(screen.getByRole('combobox').element()).minHeight).toBe('32px');
  });
});
