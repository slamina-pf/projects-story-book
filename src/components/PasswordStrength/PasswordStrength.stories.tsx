import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField } from '../FormField/FormField';
import { Input } from '../Input/Input';
import { PasswordStrength } from './PasswordStrength';

const meta = {
  title: 'Components/PasswordStrength',
  component: PasswordStrength,
  tags: ['autodocs'],
  args: { value: 'abcdefgH1' }
} satisfies Meta<typeof PasswordStrength>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Weak: Story = { args: { value: 'abc', showText: true } };
export const Fair: Story = { args: { value: 'abcdefgH1', showText: true } };
export const Good: Story = { args: { value: 'abcdefgH1!', showText: true } };
export const Strong: Story = { args: { value: 'abcdefgH1!xyz#', showText: true } };
export const Bar: Story = { args: { value: 'abcdefgH1!', display: 'bar', showText: true } };

/** Rates the password as you type. */
export const WithPasswordField: Story = {
  render: () => {
    const Demo = () => {
      const [password, setPassword] = useState('');
      return (
        <FormField label="Password" id="story-password" description="Use 8 or more characters with a mix of letters, numbers and symbols.">
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <PasswordStrength value={password} controls="story-password" showText />
        </FormField>
      );
    };
    return <Demo />;
  }
};
