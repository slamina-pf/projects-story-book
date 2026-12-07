import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { InputGroup } from './InputGroup';
import { InputGroupButton } from './InputGroupButton';
import { InputGroupText } from './InputGroupText';

const meta = {
  title: 'Components/InputGroup',
  component: InputGroup,
  tags: ['autodocs'],
  args: {
    children: (
      <>
        <InputGroupText>@</InputGroupText>
        <Input aria-label="Username" placeholder="Username" />
      </>
    )
  },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };

export const BothSides: Story = {
  args: {
    children: (
      <>
        <InputGroupText>$</InputGroupText>
        <Input aria-label="Amount (to the nearest dollar)" type="number" />
        <InputGroupText>.00</InputGroupText>
      </>
    )
  }
};

export const WithButton: Story = {
  args: {
    children: (
      <>
        <Input aria-label="Recipient's username" placeholder="Recipient's username" />
        <InputGroupButton label="Send" variant="primary" />
      </>
    )
  }
};

export const WithSelect: Story = {
  args: {
    children: (
      <>
        <Select aria-label="Category">
          <option>All</option>
          <option>Books</option>
        </Select>
        <Input aria-label="Search" placeholder="Search" />
        <InputGroupButton label="Search" />
      </>
    )
  }
};
