import type { Meta, StoryObj } from '@storybook/react-vite';
import { placeholderImage } from '../../docs/utils/placeholder';
import { Figure } from './Figure';

const meta = {
  title: 'Components/Figure',
  component: Figure,
  tags: ['autodocs'],
  args: {
    src: placeholderImage(400, 300),
    alt: 'Placeholder',
    width: 400,
    height: 300,
    caption: 'A caption for the above image.',
    rounded: true
  }
} satisfies Meta<typeof Figure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CaptionCentered: Story = {
  args: { captionAlign: 'center' }
};

export const CaptionEnd: Story = {
  args: { captionAlign: 'end' }
};

export const SquareCorners: Story = {
  args: { rounded: false }
};
