import type { Meta, StoryObj } from '@storybook/react-vite';
import { Blockquote } from './Blockquote';

const meta = {
  title: 'Components/Blockquote',
  component: Blockquote,
  tags: ['autodocs'],
  args: { children: 'A well-known quote, contained in a blockquote element.' }
} satisfies Meta<typeof Blockquote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSource: Story = {
  args: { footer: 'Someone famous', cite: 'Source Title' }
};

export const Centered: Story = {
  args: { footer: 'Someone famous', cite: 'Source Title', align: 'center' }
};

export const AlignedEnd: Story = {
  args: { footer: 'Someone famous', cite: 'Source Title', align: 'end' }
};
