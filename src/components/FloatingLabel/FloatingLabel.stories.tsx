import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { Textarea } from '../Textarea/Textarea';
import { FloatingLabel } from './FloatingLabel';

const meta = {
  title: 'Components/FloatingLabel',
  component: FloatingLabel,
  tags: ['autodocs'],
  args: { label: 'Email address', children: <Input type="email" /> },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof FloatingLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { children: <Input type="email" defaultValue="name@example.com" /> } };
export const TextareaControl: Story = { args: { label: 'Comments', children: <Textarea rows={3} /> } };
export const SelectControl: Story = {
  args: {
    label: 'Works with selects',
    children: (
      <Select>
        <option>Open this select menu</option>
        <option>One</option>
      </Select>
    )
  }
};
export const DateControl: Story = { args: { label: 'Date', children: <Input type="date" /> } };
export const Disabled: Story = { args: { children: <Input type="email" disabled /> } };
export const AlwaysFloat: Story = { args: { label: 'Name', alwaysFloat: true, children: <Input placeholder="Jane Doe" /> } };
