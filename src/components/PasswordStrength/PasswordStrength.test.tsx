import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { FormField } from '../FormField/FormField';
import { Input } from '../Input/Input';
import { PasswordStrength } from './PasswordStrength';
import { passwordCriteria, scorePassword } from './scorePassword';

describe('scorePassword (Bootstrap 6 criteria)', () => {
  test('8 criteria, 1 point each', () => {
    expect(Object.keys(passwordCriteria('x'))).toEqual([
      'minLength',
      'extraLength',
      'lowercase',
      'uppercase',
      'numbers',
      'special',
      'multipleSpecial',
      'longPassword'
    ]);
  });

  test.each([
    ['', 0, null],
    ['abc', 1, 'weak'],
    ['abcdefgh', 2, 'weak'],
    ['abcdefgH1', 4, 'fair'],
    ['abcdefgH1!', 5, 'good'],
    ['abcdefgH1!xyz', 6, 'good'],
    ['abcdefgH1!xyz#', 7, 'strong'],
    ['abcdefgH1!xyz#long', 8, 'strong']
  ] as const)('%j → %i points, %s', (password, score, strength) => {
    expect(scorePassword(password)).toEqual({ score, strength });
  });

  test('minLength changes the length criteria', () => {
    expect(passwordCriteria('abcdef', 6).minLength).toBe(true);
    expect(passwordCriteria('abcdef', 8).minLength).toBe(false);
  });
});

describe('PasswordStrength', () => {
  test('is a meter that reports the score and the level as text', async () => {
    const screen = await render(<PasswordStrength value="abcdefgH1!" />);
    const meter = screen.getByRole('meter', { name: 'Password strength' });

    await expect.element(meter).toHaveAttribute('aria-valuenow', '5');
    await expect.element(meter).toHaveAttribute('aria-valuetext', 'Good');
  });

  test('segmented: one active segment per level reached', async () => {
    const screen = await render(<PasswordStrength value="abcdefgH1" />);

    expect(screen.container.querySelectorAll('[data-active]')).toHaveLength(2);
  });

  test('bar: width grows with the level', async () => {
    const screen = await render(
      <div style={{ width: 400 }}>
        <PasswordStrength value="abcdefgH1!xyz#" display="bar" />
      </div>
    );

    expect(screen.container.querySelector('[data-bar]')!.getBoundingClientRect().width).toBe(400);
  });

  test('showText announces the level politely, with custom messages', async () => {
    const screen = await render(<PasswordStrength value="abc" showText messages={{ weak: 'Débil', fair: 'Regular', good: 'Buena', strong: 'Fuerte' }} />);
    const text = screen.getByText('Débil');

    await expect.element(text).toBeVisible();
    await expect.element(text).toHaveAttribute('aria-live', 'polite');
  });

  test('empty password: nothing active, no text', async () => {
    const screen = await render(<PasswordStrength value="" showText />);

    expect(screen.container.querySelectorAll('[data-active]')).toHaveLength(0);
    await expect.element(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'None');
  });

  test('updates live as the user types in a password field', async () => {
    const Demo = () => {
      const [password, setPassword] = useState('');
      return (
        <FormField label="Password" id="pw">
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <PasswordStrength value={password} controls="pw" showText />
        </FormField>
      );
    };
    const screen = await render(<Demo />);

    await screen.getByLabelText('Password', { exact: true }).fill('abcdefgH1!xyz#');

    await expect.element(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'Strong');
    await expect.element(screen.getByText('Strong')).toBeVisible();
  });
});
