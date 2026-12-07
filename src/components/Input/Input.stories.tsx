import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  args: { 'aria-label': 'Example', placeholder: 'Placeholder' }
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Disabled: Story = { args: { disabled: true } };
export const Readonly: Story = { args: { readOnly: true, defaultValue: 'Read-only value' } };
export const Plaintext: Story = { args: { plaintext: true, defaultValue: 'email@example.com' } };
export const Invalid: Story = { args: { invalid: true } };
export const Valid: Story = { args: { valid: true, defaultValue: 'Looks good' } };
export const Date: Story = { args: { type: 'date' } };
export const Color: Story = { args: { type: 'color', defaultValue: '#2563eb' } };
export const File: Story = { args: { type: 'file' } };
export const Search: Story = {
  args: { type: 'search', 'aria-label': 'Search', placeholder: 'Search…', startAdornment: <span aria-hidden="true">⌕</span> }
};
export const WithUnit: Story = { args: { type: 'number', 'aria-label': 'Weight', endAdornment: <span aria-hidden="true">kg</span> } };
export const Datalist: Story = {
  args: { caret: true, list: 'story-cities', 'aria-label': 'City' },
  render: (args) => (
    <>
      <Input {...args} />
      <datalist id="story-cities">
        <option value="Lima" />
        <option value="Bogotá" />
        <option value="Santiago" />
      </datalist>
    </>
  )
};
