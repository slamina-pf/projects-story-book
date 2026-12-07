import type { Meta, StoryObj } from '@storybook/react-vite';
import { placeholderImage } from '../../docs/utils/placeholder';
import { Image } from './Image';

const meta = {
  title: 'Components/Image',
  component: Image,
  tags: ['autodocs'],
  args: { src: placeholderImage(400, 240), alt: 'Placeholder', width: 400, height: 240 }
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A 1600px-wide image scales down to the available width (Tailwind's Preflight makes every image fluid). */
export const Fluid: Story = {
  args: { src: placeholderImage(1600, 400), width: 1600, height: 400 }
};

export const Thumbnail: Story = {
  args: { src: placeholderImage(200, 200), width: 200, height: 200, thumbnail: true }
};

export const Rounded: Story = {
  args: { rounded: true }
};
