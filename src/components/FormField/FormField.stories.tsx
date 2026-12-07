import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from '../Checkbox/Checkbox';
import { Input } from '../Input/Input';
import { FormField, FormGroup } from './FormField';

const meta = {
  title: 'Components/FormField',
  component: FormField,
  tags: ['autodocs'],
  args: { label: 'Email address', children: <Input type="email" placeholder="name@example.com" /> },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDescription: Story = { args: { description: "We'll never share your email with anyone else." } };
export const Invalid: Story = { args: { error: 'Please enter a valid email address.', invalid: true } };
export const Valid: Story = { args: { validFeedback: 'Looks good!', valid: true } };
export const Required: Story = { args: { required: true } };

/** Client-side validation: `data-validate` on the form; the error shows after the user leaves the field empty. */
export const ClientSideValidation: Story = {
  args: { label: 'Name', required: true, error: 'Please enter your name.', children: <Input /> },
  render: (args) => (
    <form data-validate="" noValidate>
      <FormField {...args} />
    </form>
  )
};

export const Group: Story = {
  render: () => (
    <FormGroup legend="Notifications" description="Choose how we contact you.">
      <Checkbox label="Email" defaultChecked />
      <Checkbox label="SMS" />
      <Checkbox label="Push notifications" />
    </FormGroup>
  )
};
