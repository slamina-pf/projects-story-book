import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { ButtonGroup, ButtonToolbar } from './ButtonGroup';
import { ToggleButton } from './ToggleButton';

const meta = {
  title: 'Components/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Basic example',
    children: (
      <>
        <Button label="Left" appearance="outline" />
        <Button label="Middle" appearance="outline" />
        <Button label="Right" appearance="outline" />
      </>
    )
  },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Solid: Story = {
  args: {
    divider: true,
    children: (
      <>
        <Button label="Left" />
        <Button label="Middle" />
        <Button label="Right" />
      </>
    )
  }
};
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Vertical: Story = { args: { vertical: true } };

export const ToggleCheckboxes: Story = {
  args: {
    'aria-label': 'Text style',
    children: (
      <>
        <ToggleButton label="Bold" defaultChecked />
        <ToggleButton label="Italic" />
        <ToggleButton label="Underline" />
      </>
    )
  }
};

export const ToggleRadios: Story = {
  args: {
    'aria-label': 'View',
    children: (
      <>
        <ToggleButton type="radio" name="story-view" label="List" defaultChecked />
        <ToggleButton type="radio" name="story-view" label="Grid" />
        <ToggleButton type="radio" name="story-view" label="Board" />
      </>
    )
  }
};

export const Toolbar: Story = {
  render: () => (
    <ButtonToolbar aria-label="Toolbar with button groups">
      <ButtonGroup aria-label="First group">
        <Button label="1" appearance="outline" />
        <Button label="2" appearance="outline" />
        <Button label="3" appearance="outline" />
      </ButtonGroup>
      <ButtonGroup aria-label="Second group">
        <Button label="5" variant="secondary" />
        <Button label="6" variant="secondary" />
      </ButtonGroup>
    </ButtonToolbar>
  )
};
