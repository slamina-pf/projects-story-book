import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn, userEvent, within } from 'storybook/test';
import { problem, sampleAdultMe, sampleMembers, sampleShoppingLists } from '../shared/fixtures';
import { ShoppingListsPage } from './ShoppingListsPage';

const meta = {
  title: 'Templates/Homelab/ShoppingListsPage',
  component: ShoppingListsPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    user: sampleAdultMe,
    lists: sampleShoppingLists,
    members: sampleMembers,
    listHref: (id: string) => `#shopping/${id}`,
    create: { onSubmit: fn() },
    onLoadMore: fn()
  }
} satisfies Meta<typeof ShoppingListsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { lists: [] } };
export const Loading: Story = { args: { lists: [], loading: true } };
/** "New list" was pressed and "Only some people" chosen; guests and deactivated members aren't offered */
export const Creating: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'New list' }));
    await userEvent.click(canvas.getByRole('radio', { name: 'Only some people' }));
  }
};
/** The API returned a `next_cursor` */
export const HasMore: Story = { args: { hasMore: true } };
/** Back from a list that was deleted meanwhile */
export const WithNotice: Story = { args: { notice: 'That list was deleted, or it isn’t shared with you any more.' } };
/** 503 while loading the lists */
export const Unavailable: Story = { args: { lists: [], error: problem(503, 'SERVICE_UNAVAILABLE') } };
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
