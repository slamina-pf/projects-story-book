import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Dropdown } from './Dropdown';

const meta = {
  title: 'Components/Dropdown',
  component: Dropdown,
  tags: ['autodocs'],
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Options',
    items: [
      { label: 'Edit', onClick: fn() },
      { label: 'Duplicate', onClick: fn() },
      { label: 'Delete', onClick: fn() }
    ]
  }
};

export const WithLinks: Story = {
  args: {
    label: 'Account',
    variant: 'secondary',
    items: [
      { label: 'Profile', href: '/profile' },
      { label: 'Settings', href: '/settings' },
      { label: 'Sign out', onClick: fn() }
    ]
  }
};

export const DangerVariant: Story = {
  args: {
    label: 'Danger zone',
    variant: 'danger',
    items: [{ label: 'Delete account', onClick: fn() }]
  }
};
