import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Checkbox } from '../Checkbox/Checkbox';
import { Input } from '../Input/Input';
import { FormField, FormGroup } from './FormField';

describe('FormField', () => {
  test('labels the control inside it', async () => {
    const screen = await render(
      <FormField label="Email">
        <Input type="email" />
      </FormField>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Email' })).toBeVisible();
  });

  test('describes the control with its description', async () => {
    const screen = await render(
      <FormField label="Email" description="We'll never share it.">
        <Input type="email" />
      </FormField>
    );

    await expect.element(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription("We'll never share it.");
  });

  test('hides the error until invalid, then shows it, marks the control invalid and announces it', async () => {
    let screen = await render(
      <FormField label="Email" error="Enter a valid email.">
        <Input type="email" />
      </FormField>
    );
    await expect.element(screen.getByText('Enter a valid email.')).not.toBeVisible();
    await expect.element(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    await screen.unmount();

    screen = await render(
      <FormField label="Email" error="Enter a valid email." invalid>
        <Input type="email" />
      </FormField>
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    await expect.element(screen.getByText('Enter a valid email.')).toBeVisible();
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    await expect.element(input).toHaveAccessibleDescription('Enter a valid email.');
  });

  test('shows valid feedback when valid', async () => {
    const screen = await render(
      <FormField label="Name" validFeedback="Looks good!" valid>
        <Input />
      </FormField>
    );

    await expect.element(screen.getByText('Looks good!')).toBeVisible();
    await expect.element(screen.getByRole('textbox')).toHaveAttribute('data-valid');
  });

  test('client-side validation: in a data-validate form the error appears after the user leaves an invalid field', async () => {
    const screen = await render(
      <form data-validate="" noValidate>
        <FormField label="Name" error="Name is required." required>
          <Input />
        </FormField>
        <button type="button">Next</button>
      </form>
    );
    const error = screen.getByText('Name is required.');
    await expect.element(error).not.toBeVisible();

    await screen.getByRole('textbox', { name: 'Name' }).click();
    await userEvent.keyboard('a{Backspace}');
    await userEvent.tab();

    await expect.element(error).toBeVisible();
  });

  test('passes required and size to the control', async () => {
    const screen = await render(
      <FormField label="Name" required size="large">
        <Input />
      </FormField>
    );
    const input = screen.getByRole('textbox');

    await expect.element(input).toBeRequired();
    expect(getComputedStyle(input.element()).minHeight).toBe('44px');
  });
});

describe('FormGroup', () => {
  test('groups controls under a legend', async () => {
    const screen = await render(
      <FormGroup legend="Notifications" description="Choose at least one.">
        <Checkbox label="Email" />
        <Checkbox label="SMS" />
      </FormGroup>
    );
    const group = screen.getByRole('group', { name: 'Notifications' });

    await expect.element(group).toBeVisible();
    await expect.element(group).toHaveAccessibleDescription('Choose at least one.');
    expect(group.getByRole('checkbox').elements()).toHaveLength(2);
  });

  test('shows the group error only when invalid', async () => {
    let screen = await render(
      <FormGroup legend="Plan" error="Pick a plan.">
        <Checkbox label="Basic" />
      </FormGroup>
    );
    expect(screen.container.textContent).not.toContain('Pick a plan.');
    await screen.unmount();

    screen = await render(
      <FormGroup legend="Plan" error="Pick a plan." invalid>
        <Checkbox label="Basic" />
      </FormGroup>
    );
    await expect.element(screen.getByRole('group', { name: 'Plan' })).toHaveAccessibleDescription('Pick a plan.');
  });
});
