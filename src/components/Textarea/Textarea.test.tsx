import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { FormField } from '../FormField/FormField';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  test('renders a multi-line text box that accepts typing', async () => {
    const screen = await render(<Textarea aria-label="Comments" rows={3} />);
    const textarea = screen.getByRole('textbox', { name: 'Comments' });

    await textarea.fill('Hello\nworld');

    await expect.element(textarea).toHaveValue('Hello\nworld');
    await expect.element(textarea).toHaveAttribute('rows', '3');
  });

  test('is only resizable vertically and has the control frame', async () => {
    const screen = await render(<Textarea aria-label="x" />);
    const s = getComputedStyle(screen.getByRole('textbox').element());

    expect(s.resize).toBe('vertical');
    expect(s.borderTopWidth).toBe('1px');
    expect(s.borderTopLeftRadius).toBe('8px');
  });

  test('is wired up by FormField and can be invalid', async () => {
    const screen = await render(
      <FormField label="Bio" error="Too short." invalid>
        <Textarea />
      </FormField>
    );
    const textarea = screen.getByRole('textbox', { name: 'Bio' });

    await expect.element(textarea).toHaveAttribute('aria-invalid', 'true');
    await expect.element(textarea).toHaveAccessibleDescription('Too short.');
  });

  test('disabled', async () => {
    const screen = await render(<Textarea aria-label="x" disabled />);

    await expect.element(screen.getByRole('textbox')).toBeDisabled();
  });
});
