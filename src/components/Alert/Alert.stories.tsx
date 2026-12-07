import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Alert } from './Alert';

const meta = {
  title: 'Components/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: { message: 'This is an alert message.' },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Success: Story = {
  args: { variant: 'success' },
};

export const Danger: Story = {
  args: { variant: 'danger' },
};

export const Warning: Story = {
  args: { variant: 'warning' },
};

export const Info: Story = {
  args: { variant: 'info' },
};

export const Dismissible: Story = {
  args: { variant: 'info', onClose: fn() },
};

export const Accent: Story = { args: { variant: 'accent' } };
export const Inverse: Story = { args: { variant: 'inverse' } };

export const WithHeadingAndContent: Story = {
  args: {
    variant: 'success',
    heading: 'Well done!',
    message: (
      <>
        You successfully read this important alert message. <a href="#more">Learn more</a>.
      </>
    ),
    children: (
      <>
        <hr />
        <p>Whenever you need to, be sure to use spacing utilities to keep things nice and tidy.</p>
      </>
    )
  }
};

export const WithIcon: Story = {
  args: {
    variant: 'warning',
    message: 'Your subscription expires in 3 days.',
    icon: (
      <svg viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1 0.5 14.5h15L8 1Zm-.75 5h1.5v4.5h-1.5V6Zm0 5.5h1.5V13h-1.5v-1.5Z" />
      </svg>
    )
  }
};
