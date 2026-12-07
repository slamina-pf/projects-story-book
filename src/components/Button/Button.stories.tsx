import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary', label: 'Button' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'Button' },
};

export const Success: Story = {
  args: { variant: 'success', label: 'Button' },
};

export const Danger: Story = {
  args: { variant: 'danger', label: 'Button' },
};

export const Warning: Story = {
  args: { variant: 'warning', label: 'Button' },
};

export const Info: Story = {
  args: { variant: 'info', label: 'Button' },
};

export const Medium: Story = {
  args: { size: 'medium', label: 'Button' },
};

export const Large: Story = {
  args: { size: 'large', label: 'Button' },
};

export const Small: Story = {
  args: { size: 'small', label: 'Button' },
};

export const Accent: Story = { args: { variant: 'accent', label: 'Button' } };
export const Inverse: Story = { args: { variant: 'inverse', label: 'Button' } };
export const Outline: Story = { args: { appearance: 'outline', label: 'Button' } };
export const Subtle: Story = { args: { appearance: 'subtle', label: 'Button' } };
export const Text: Story = { args: { appearance: 'text', label: 'Button' } };
export const Link: Story = { args: { appearance: 'link', label: 'Link button' } };
export const Styled: Story = { args: { styled: true, label: 'Styled' } };
export const XSmall: Story = { args: { size: 'xsmall', label: 'Button' } };
export const WithIcon: Story = {
  args: {
    label: 'Download',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path d="M8 2v8m-3-3 3 3 3-3M3 13h10" />
      </svg>
    )
  }
};
export const IconOnly: Story = { args: { ...WithIcon.args, iconOnly: true, appearance: 'outline' } };
export const Pressed: Story = { args: { label: 'Bold', pressed: true, appearance: 'outline' } };
export const Disabled: Story = { args: { label: 'Button', disabled: true } };
export const AsLink: Story = { args: { label: 'Go to docs', href: '#docs' } };
export const FullWidth: Story = { args: { label: 'Continue', fullWidth: true } };
