import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormGroup } from '../FormField/FormField';
import { Radio } from './Radio';

const meta = {
  title: 'Components/Radio',
  component: Radio,
  tags: ['autodocs'],
  args: { name: 'story-radio', label: 'Default radio' }
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const WithDescription: Story = { args: { description: 'Arrives in 1–2 business days.' } };
export const Disabled: Story = { args: { disabled: true } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Success: Story = { args: { variant: 'success', defaultChecked: true } };
export const Warning: Story = { args: { variant: 'warning', defaultChecked: true } };
export const Invalid: Story = { args: { invalid: true } };

export const Group: Story = {
  render: () => (
    <FormGroup legend="Shipping">
      <Radio name="shipping" value="standard" label="Standard" description="4–6 business days" defaultChecked />
      <Radio name="shipping" value="express" label="Express" description="1–2 business days" />
      <Radio name="shipping" value="pickup" label="Pick up in store" disabled />
    </FormGroup>
  )
};

export const Cards: Story = {
  render: () => (
    <FormGroup legend="Plan">
      <Radio name="plan" value="free" label="Free" description="For personal projects" card defaultChecked />
      <Radio name="plan" value="pro" label="Pro" description="For growing teams" card />
    </FormGroup>
  )
};
