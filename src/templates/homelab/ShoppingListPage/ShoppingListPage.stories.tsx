import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleAdultMe, sampleMe, sampleMembers, sampleShoppingItems, sampleShoppingLists } from '../shared/fixtures';
import { ShoppingListPage, type ShoppingListPageProps } from './ShoppingListPage';

const [familyList, sharedList] = sampleShoppingLists;

const meta = {
  title: 'Templates/Homelab/ShoppingListPage',
  component: ShoppingListPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    user: sampleMe,
    list: familyList,
    items: sampleShoppingItems,
    members: sampleMembers,
    backHref: '#shopping',
    onToggleItem: fn(),
    onDismissError: fn(),
    add: { onSubmit: fn() },
    editing: { onEdit: fn(), onCancel: fn(), onSubmit: fn(), onDelete: fn() },
    onClearChecked: fn(),
    settings: { onSubmit: fn(), onDelete: fn() }
  }
} satisfies Meta<typeof ShoppingListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

const Interactive = (props: ShoppingListPageProps) => {
  const [items, setItems] = useState(props.items ?? []);
  const [itemId, setItemId] = useState<string | null>(null);
  return (
    <ShoppingListPage
      {...props}
      items={items}
      onToggleItem={(id, checked) => setItems(items.map((item) => (item.id === id ? { ...item, checked } : item)))}
      add={{
        onSubmit: (values) =>
          setItems([...items, { ...sampleShoppingItems[0], quantity: null, note: null, category: 'OTHER', ...values, id: crypto.randomUUID() }])
      }}
      editing={{
        itemId,
        onEdit: setItemId,
        onCancel: () => setItemId(null),
        onSubmit: (id, changes) => {
          setItems(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
          setItemId(null);
        },
        onDelete: (id) => setItems(items.filter((item) => item.id !== id))
      }}
      onClearChecked={() => setItems(items.filter((item) => !item.checked))}
    />
  );
};

/** Works like the app, without an API: add, check off, edit and clear items */
export const Default: Story = { render: (args) => <Interactive {...args} /> };
/** Large rows to check off with one hand; no adding, editing or settings */
export const ShoppingMode: Story = { render: (args) => <Interactive {...args} />, args: { defaultShoppingMode: true }, globals: { viewport: { value: 'mobile1' } } };
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
export const Empty: Story = { args: { items: [] } };
export const EverythingChecked: Story = { args: { items: sampleShoppingItems.filter((item) => item.checked) } };
export const EditingItem: Story = { args: { editing: { itemId: 'i1', onEdit: fn(), onCancel: fn(), onSubmit: fn(), onDelete: fn() } } };
/** The owner of a list shared with some people can change who sees it */
export const SharedByMe: Story = { args: { user: sampleAdultMe, list: sharedList, items: sampleShoppingItems.slice(0, 1) } };
/** Someone it was shared with works with the items, but can't manage the list */
export const SharedWithMe: Story = { args: { list: sharedList, items: sampleShoppingItems.slice(0, 1) } };
/** An item couldn't be added: it goes back in the form */
export const AddFailed: Story = { args: { add: { onSubmit: fn(), error: problem(503, 'SERVICE_UNAVAILABLE'), failed: { name: 'Queso' } } } };
/** Checking an item off failed because someone deleted it */
export const ToggleFailed: Story = { args: { error: problem(404, 'NOT_FOUND') } };
export const SettingsSaved: Story = { args: { settings: { onSubmit: fn(), onDelete: fn(), saved: true } } };
export const Loading: Story = { args: { list: undefined, items: undefined } };
/** 404: it doesn't exist or it is private */
export const NotFound: Story = { args: { list: undefined, loadError: problem(404, 'NOT_FOUND') } };
