import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Menu } from './Menu';

const icon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
    <path d="M2 13.5h12M4 11l7-7 2 2-7 7H4v-2Z" />
  </svg>
);

const meta = {
  title: 'Components/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    label: 'Menu',
    onOpenChange: fn(),
    items: [
      { label: 'Action', onClick: fn() },
      { label: 'Another action', onClick: fn() },
      { label: 'Something else here', onClick: fn() },
      { type: 'divider' },
      { label: 'Separated link', href: '#separated' }
    ]
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 280 }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { appearance: 'outline', variant: 'secondary' } };
export const Translucent: Story = { args: { translucent: true } };
export const PlacementEnd: Story = { args: { placement: 'bottom-end' } };

export const ItemStates: Story = {
  args: {
    items: [
      { label: 'Regular item' },
      { label: 'Active item', href: '#active', active: true },
      { label: 'Disabled item', disabled: true },
      { label: 'Delete', variant: 'danger' }
    ]
  }
};

export const IconsAndDescriptions: Story = {
  args: {
    items: [
      { label: 'Edit', icon, description: 'Change the name and details' },
      { label: 'Duplicate', icon, description: 'Make an exact copy' }
    ]
  }
};

export const HeadersAndText: Story = {
  args: {
    items: [
      { type: 'header', label: 'Account' },
      { label: 'Profile' },
      { label: 'Settings' },
      { type: 'divider' },
      { type: 'text', content: 'Signed in as ana@example.com' }
    ]
  }
};

export const Selectable: Story = {
  args: {
    label: 'Sort by',
    items: [
      { label: 'Newest', selected: true },
      { label: 'Oldest', selected: false },
      { label: 'Name', selected: false }
    ]
  }
};

export const Submenus: Story = {
  args: {
    label: 'File',
    items: [
      { label: 'New file' },
      { label: 'Export', items: [{ label: 'PDF' }, { label: 'PNG' }, { label: 'More formats', items: [{ label: 'SVG' }, { label: 'WebP' }] }] },
      { label: 'Share', items: [{ label: 'Copy link' }, { label: 'Email' }] }
    ]
  }
};

export const KeepOpenOnSelect: Story = { args: { autoClose: 'outside' } };

export const Scrollable: Story = {
  args: { scrollable: true, items: Array.from({ length: 40 }, (_, i) => ({ label: `Item ${i + 1}` })) }
};
