import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { FormField } from '../FormField/FormField';
import { OtpInput } from './OtpInput';

const slots = (root: Element) => [...root.querySelectorAll('[data-slot]')].map((slot) => slot.textContent);

describe('OtpInput', () => {
  test('is one labelled input set up for one-time codes, with a slot per character', async () => {
    const screen = await render(
      <FormField label="Verification code">
        <OtpInput />
      </FormField>
    );
    const input = screen.getByRole('textbox', { name: 'Verification code' });

    await expect.element(input).toHaveAttribute('autocomplete', 'one-time-code');
    await expect.element(input).toHaveAttribute('inputmode', 'numeric');
    expect(slots(screen.container)).toHaveLength(6);
  });

  test('typing fills the slots and onComplete fires once the code is complete', async () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    const screen = await render(<OtpInput aria-label="Code" length={4} onChange={onChange} onComplete={onComplete} />);

    await screen.getByRole('textbox').click();
    await userEvent.keyboard('1234');

    expect(slots(screen.container)).toEqual(['1', '2', '3', '4']);
    expect(onChange).toHaveBeenLastCalledWith('1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  test('never accepts more characters than slots', async () => {
    const screen = await render(<OtpInput aria-label="Code" length={4} />);

    await screen.getByRole('textbox').fill('123456');

    expect(slots(screen.container)).toEqual(['1', '2', '3', '4']);
  });

  test('pasting keeps only the allowed characters (e.g. "123-456" → 123456)', async () => {
    const onComplete = vi.fn();
    const screen = await render(<OtpInput aria-label="Code" onComplete={onComplete} />);

    await screen.getByRole('textbox').fill('123-456');

    expect(slots(screen.container)).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  test('type="alpha" rejects digits; alphanumeric accepts both', async () => {
    const screen = await render(
      <div>
        <OtpInput aria-label="Alpha" length={4} type="alpha" />
        <OtpInput aria-label="Mixed" length={4} type="alphanumeric" />
      </div>
    );
    const [alpha, mixed] = screen.getByRole('textbox').elements();

    await screen.getByRole('textbox', { name: 'Alpha' }).fill('a1b2');
    await screen.getByRole('textbox', { name: 'Mixed' }).fill('a1b2');

    expect((alpha as HTMLInputElement).value).toBe('ab');
    expect((mixed as HTMLInputElement).value).toBe('a1b2');
  });

  test('mask shows dots instead of characters', async () => {
    const screen = await render(<OtpInput aria-label="PIN" length={4} mask defaultValue="1234" />);

    expect(slots(screen.container)).toEqual(['•', '•', '•', '•']);
  });

  test('groups add a separator between slot groups', async () => {
    const screen = await render(<OtpInput aria-label="Code" groups={[3, 3]} separator="-" />);

    expect(screen.container.textContent).toBe('-');
    expect(slots(screen.container)).toHaveLength(6);
  });

  test('the slot at the caret is marked active while focused', async () => {
    const screen = await render(<OtpInput aria-label="Code" length={4} />);

    await screen.getByRole('textbox').click();
    await userEvent.keyboard('12');

    await expect.poll(() => screen.container.querySelector('[data-active]')?.getAttribute('data-slot')).toBe('2');
  });

  test('clicking a filled slot and typing replaces that character', async () => {
    const screen = await render(<OtpInput aria-label="Code" length={4} defaultValue="1234" />);
    const slot = screen.container.querySelector('[data-slot="1"]')!.getBoundingClientRect();
    const input = screen.getByRole('textbox').element();
    const box = input.getBoundingClientRect();

    await userEvent.click(input, { position: { x: slot.left - box.left + slot.width / 2, y: box.height / 2 } });
    await userEvent.keyboard('9');

    expect(slots(screen.container)).toEqual(['1', '9', '3', '4']);
  });

  test('disabled and invalid', async () => {
    const screen = await render(<OtpInput aria-label="Code" disabled invalid />);
    const input = screen.getByRole('textbox');

    await expect.element(input).toBeDisabled();
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  });
});
