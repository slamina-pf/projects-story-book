import { useState } from 'react';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { problem, sampleAdmin, sampleAdultMe, sampleMe, sampleMembers, sampleShoppingItems, sampleShoppingLists } from '../shared/fixtures';
import { ShoppingListPage, type ShoppingListPageProps } from './ShoppingListPage';

const [familyList, sharedList] = sampleShoppingLists;
const leo = sampleMembers[2];
const abuela = sampleMembers[3];

const editing = (extra = {}) => ({ onEdit: vi.fn(), onCancel: vi.fn(), onSubmit: vi.fn(), onDelete: vi.fn(), ...extra });
const settings = (extra = {}) => ({ onSubmit: vi.fn(), onDelete: vi.fn(), ...extra });

// `user` is Mamá: she owns the family list; Sofía owns the shared one.
const page = (props: Partial<ShoppingListPageProps> = {}) => (
  <ShoppingListPage user={sampleMe} list={familyList} items={sampleShoppingItems} members={sampleMembers} {...props} />
);

describe('ShoppingListPage items', () => {
  test('groups what is left by aisle in the store’s order, with the checked items last', async () => {
    const screen = await render(page());
    await expect.element(screen.getByRole('status')).toMatchTextContent(/5 left · 2 in the cart/);
    const headings = [...screen.container.querySelectorAll('h3')].map((h) => h.textContent);
    expect(headings).toEqual(['Fruit & vegetables', 'Dairy & eggs', 'Bakery', 'Other', 'In the cart']);
    const cart = screen.getByRole('region', { name: 'In the cart' });
    await expect.element(cart.getByRole('checkbox', { name: /Huevos/ })).toBeChecked();
  });

  test('shows items of an unknown category under Other', async () => {
    const screen = await render(page({ items: [{ ...sampleShoppingItems[0], category: 'GARDEN' }] }));
    await expect.element(screen.getByRole('region', { name: 'Other' }).getByRole('checkbox', { name: /Leche/ })).toBeInTheDocument();
  });

  test('checks off and puts back', async () => {
    const onToggleItem = vi.fn();
    const screen = await render(page({ onToggleItem }));
    await screen.getByRole('checkbox', { name: /Leche/ }).click();
    expect(onToggleItem).toHaveBeenLastCalledWith('i1', true);
    await screen.getByRole('checkbox', { name: /Huevos/ }).click();
    expect(onToggleItem).toHaveBeenLastCalledWith('i6', false);
  });

  test('moves the focus to the next item after checking one off with the keyboard', async () => {
    const Live = () => {
      const [items, setItems] = useState(sampleShoppingItems);
      return page({ items, onToggleItem: (id, checked) => setItems(items.map((item) => (item.id === id ? { ...item, checked } : item))) });
    };
    const screen = await render(<Live />);
    (screen.getByRole('checkbox', { name: /Tomates/ }).element() as HTMLElement).focus();
    await userEvent.keyboard(' ');
    await expect.element(screen.getByRole('checkbox', { name: /Aguacates/ })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.element(screen.getByRole('checkbox', { name: /Leche/ })).toHaveFocus();
  });

  test('is read-only without shopping.write', async () => {
    const screen = await render(
      page({ user: { ...sampleMe, permissions: ['shopping.read'] }, onToggleItem: vi.fn(), add: { onSubmit: vi.fn() }, editing: editing(), onClearChecked: vi.fn(), settings: settings() })
    );
    await expect.element(screen.getByRole('checkbox', { name: /Leche/ })).toBeDisabled();
    expect(screen.container.querySelectorAll('button, form')).toHaveLength(0);
  });

  test('clears the checked items after confirming', async () => {
    const onClearChecked = vi.fn();
    const screen = await render(page({ onClearChecked }));
    await screen.getByRole('button', { name: 'Clear checked' }).click();
    await expect.element(screen.getByText('Remove the 2 checked items from the list?')).toBeInTheDocument();
    expect(onClearChecked).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Yes, remove them' }).click();
    expect(onClearChecked).toHaveBeenCalledTimes(1);
    await screen.rerender(page({ onClearChecked, clearing: true }));
    await expect.element(screen.getByRole('button', { name: 'Clearing…' })).toBeDisabled();
  });

  test('has nothing to clear when nothing is checked', async () => {
    const screen = await render(page({ items: [], onClearChecked: vi.fn() }));
    await expect.element(screen.getByText('Nothing on the list yet.')).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Clear checked' })).not.toBeInTheDocument();
  });

  test('shows an action’s error, which can be dismissed', async () => {
    const onDismissError = vi.fn();
    const screen = await render(page({ error: problem(404, 'NOT_FOUND'), onDismissError }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/Someone may have deleted it/);
    await screen.getByRole('button', { name: 'Dismiss' }).click();
    expect(onDismissError).toHaveBeenCalledTimes(1);
  });
});

describe('ShoppingListPage adding', () => {
  test('adds with Enter, empties the field and stays in it for the next one', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ add: { onSubmit } }));
    const field = screen.getByRole('textbox', { name: 'Add an item' });
    await field.fill('  Queso ');
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenLastCalledWith({ name: 'Queso' });
    await expect.element(field).toHaveValue('');
    await expect.element(field).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test('adds with quantity, category and note', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ add: { onSubmit } }));
    await screen.getByRole('button', { name: 'Quantity, category, note' }).click();
    await screen.getByRole('textbox', { name: 'Add an item' }).fill('Queso');
    await screen.getByLabelText('Quantity').fill('200 g');
    await screen.getByLabelText('Category').selectOptions('DAIRY');
    await screen.getByLabelText('Note').fill('Rallado');
    await screen.getByRole('button', { name: 'Add', exact: true }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Queso', quantity: '200 g', category: 'DAIRY', note: 'Rallado' });
    await expect.element(screen.getByLabelText('Quantity')).toHaveValue('');
  });

  test('puts an item that failed back in the form', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ add: { onSubmit } }));
    await screen.rerender(page({ add: { onSubmit, error: problem(503, 'SERVICE_UNAVAILABLE'), failed: { name: 'Queso', quantity: '200 g' } } }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/“Queso” wasn’t added/);
    await expect.element(screen.getByRole('textbox', { name: 'Add an item' })).toHaveValue('Queso');
    await expect.element(screen.getByLabelText('Quantity')).toHaveValue('200 g');
  });

  test('doesn’t overwrite what is being typed when an earlier item fails', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ add: { onSubmit } }));
    await screen.getByRole('textbox', { name: 'Add an item' }).fill('Pan');
    const error = problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'name', message: 'Not allowed.' }] });
    await screen.rerender(page({ add: { onSubmit, error, failed: { name: 'Queso' } } }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/“Queso” wasn’t added.*Not allowed/);
    await expect.element(screen.getByRole('textbox', { name: 'Add an item' })).toHaveValue('Pan');
  });
});

describe('ShoppingListPage editing', () => {
  test('asks to edit an item', async () => {
    const actions = editing();
    const screen = await render(page({ editing: actions }));
    await screen.getByRole('button', { name: 'Edit Leche' }).click();
    expect(actions.onEdit).toHaveBeenCalledExactlyOnceWith('i1');
  });

  test('sends only what changed, with null for what was emptied', async () => {
    const actions = editing({ itemId: 'i1' });
    const screen = await render(page({ editing: actions }));
    const form = screen.getByRole('form', { name: 'Edit Leche' });
    await expect.element(form.getByLabelText('Item')).toHaveFocus();
    await form.getByLabelText('Quantity').fill('3 L');
    await form.getByLabelText('Note').fill('');
    await form.getByRole('button', { name: 'Save' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith('i1', { quantity: '3 L', note: null });
  });

  test('keeps someone else’s change to a field that wasn’t touched', async () => {
    const actions = editing({ itemId: 'i1' });
    const screen = await render(page({ editing: actions }));
    await screen.getByLabelText('Quantity').fill('3 L');
    await screen.rerender(page({ editing: actions, items: [{ ...sampleShoppingItems[0], name: 'Leche entera' }] }));
    await expect.element(screen.getByLabelText('Item')).toHaveValue('Leche entera');
    await screen.getByRole('button', { name: 'Save' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith('i1', { quantity: '3 L' });
  });

  test('requires a name, and just closes when nothing changed', async () => {
    const actions = editing({ itemId: 'i1' });
    const screen = await render(page({ editing: actions }));
    await screen.getByLabelText('Item').fill(' ');
    await screen.getByRole('button', { name: 'Save' }).click();
    await expect.element(screen.getByText('Enter what to buy.')).toBeInTheDocument();
    await screen.getByLabelText('Item').fill('Leche');
    await screen.getByRole('button', { name: 'Save' }).click();
    expect(actions.onSubmit).not.toHaveBeenCalled();
    expect(actions.onCancel).toHaveBeenCalledTimes(1);
  });

  test('deletes after confirming', async () => {
    const actions = editing({ itemId: 'i1' });
    const screen = await render(page({ editing: actions }));
    await screen.getByRole('button', { name: 'Delete item' }).click();
    expect(actions.onDelete).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Yes, delete' }).click();
    expect(actions.onDelete).toHaveBeenCalledExactlyOnceWith('i1');
  });

  test('shows the API’s error and disables saving while it is in flight', async () => {
    const screen = await render(page({ editing: editing({ itemId: 'i1', submitting: true, error: problem(404, 'NOT_FOUND') }) }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/not there any more/);
    await expect.element(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });
});

describe('ShoppingListPage shopping mode', () => {
  test('keeps only the items to check off, until done', async () => {
    const onShoppingModeChange = vi.fn();
    const onToggleItem = vi.fn();
    const all = { onToggleItem, onShoppingModeChange, add: { onSubmit: vi.fn() }, editing: editing({ itemId: 'i1' }), onClearChecked: vi.fn(), settings: settings(), backHref: '/shopping' };
    const screen = await render(page(all));
    await screen.getByRole('button', { name: 'Start shopping' }).click();
    expect(onShoppingModeChange).toHaveBeenLastCalledWith(true);
    expect(screen.container.querySelectorAll('button')).toHaveLength(1);
    expect(screen.container.querySelectorAll('form, a')).toHaveLength(0);

    const row = screen.getByRole('checkbox', { name: /Leche/ });
    expect(row.element().parentElement!.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
    // The label covers the whole row, so a tap anywhere on it counts
    const { right, bottom } = row.element().parentElement!.getBoundingClientRect();
    expect(document.elementFromPoint(right - 5, bottom - 5)?.tagName).toBe('LABEL');
    await row.click({ force: true }); // a real click there: the label receives it
    expect(onToggleItem).toHaveBeenCalledExactlyOnceWith('i1', true);

    await screen.getByRole('button', { name: 'Done shopping' }).click();
    expect(onShoppingModeChange).toHaveBeenLastCalledWith(false);
    await expect.element(screen.getByRole('textbox', { name: 'Add an item' })).toBeInTheDocument();
  });

  test('can start in shopping mode', async () => {
    const screen = await render(page({ defaultShoppingMode: true }));
    await expect.element(screen.getByRole('button', { name: 'Done shopping' })).toBeInTheDocument();
  });
});

describe('ShoppingListPage settings', () => {
  test('anyone who sees a family list can rename it, but only its owner decides who sees it', async () => {
    const actions = settings();
    const screen = await render(page({ user: sampleAdultMe, settings: actions }));
    await expect.element(screen.getByText('Created by Mamá')).toBeInTheDocument();
    await expect.element(screen.getByRole('radio', { name: 'Only me' })).not.toBeInTheDocument();
    await screen.getByLabelText('List name').fill('Mercado');
    await screen.getByRole('button', { name: 'Save list' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Mercado' });
  });

  test('someone a list was shared with can’t manage it', async () => {
    const screen = await render(page({ list: sharedList, add: { onSubmit: vi.fn() }, settings: settings() }));
    await expect.element(screen.getByText('Shared · Created by Sofía')).toBeInTheDocument();
    await expect.element(screen.getByRole('textbox', { name: 'Add an item' })).toBeInTheDocument();
    await expect.element(screen.getByRole('heading', { name: 'List settings' })).not.toBeInTheDocument();
  });

  test('the owner changes who it is shared with', async () => {
    const actions = settings();
    const screen = await render(page({ user: sampleAdultMe, list: sharedList, settings: actions }));
    await expect.element(screen.getByRole('checkbox', { name: 'Leo' })).toBeChecked();
    await screen.getByRole('checkbox', { name: 'Mamá' }).click();
    await screen.getByRole('button', { name: 'Save list' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith({ shared_with: [leo.id, sampleAdmin.id] });
  });

  test('leaving SHARED sends only the new visibility', async () => {
    const actions = settings();
    const screen = await render(page({ user: sampleAdultMe, list: sharedList, settings: actions }));
    await screen.getByRole('radio', { name: 'Only me' }).click();
    await screen.getByRole('button', { name: 'Save list' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith({ visibility: 'PRIVATE' });
  });

  test('someone deactivated after sharing can still be taken off', async () => {
    const screen = await render(page({ user: sampleAdultMe, list: { ...sharedList, shared_with: [leo.id, abuela.id] }, settings: settings() }));
    await expect.element(screen.getByRole('checkbox', { name: 'Abuela (deactivated)' })).toBeChecked();
  });

  test('a list shared with nobody can still be renamed, but not newly shared with nobody', async () => {
    const actions = settings();
    const screen = await render(page({ user: sampleAdultMe, list: { ...sharedList, shared_with: [] }, settings: actions }));
    await screen.getByLabelText('List name').fill('Fiesta');
    await screen.getByRole('button', { name: 'Save list' }).click();
    expect(actions.onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Fiesta' });
    await screen.getByRole('checkbox', { name: 'Leo' }).click();
    await screen.getByRole('checkbox', { name: 'Leo' }).click();
    await screen.getByRole('button', { name: 'Save list' }).click();
    await expect.element(screen.getByText('Choose at least one person.')).toBeInTheDocument();
    expect(actions.onSubmit).toHaveBeenCalledTimes(1);
  });

  test('confirms what was saved and follows later changes to the list', async () => {
    const screen = await render(page({ settings: settings() }));
    await screen.getByLabelText('List name').fill('Mercado');
    await screen.rerender(page({ list: { ...familyList, name: 'Mercado' }, settings: settings({ saved: true }) }));
    await expect.element(screen.getByText('List saved.')).toBeInTheDocument();
    await screen.rerender(page({ list: { ...familyList, name: 'Feria' }, settings: settings({ saved: true }) }));
    await expect.element(screen.getByLabelText('List name')).toHaveValue('Feria');
  });

  test('deletes the list after confirming, and shows errors', async () => {
    const actions = settings({ error: problem(403, 'NOT_OWNER') });
    const screen = await render(page({ settings: actions }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/Only the person who created the list/);
    await screen.getByRole('button', { name: 'Delete list' }).click();
    expect(actions.onDelete).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Yes, delete it' }).click();
    expect(actions.onDelete).toHaveBeenCalledTimes(1);
    await screen.rerender(page({ settings: settings({ deleting: true }) }));
    await expect.element(screen.getByRole('button', { name: 'Deleting…' })).toBeDisabled();
    await expect.element(screen.getByRole('button', { name: 'Save list' })).toBeDisabled();
  });
});

describe('ShoppingListPage loading', () => {
  test('says it is loading without a list', async () => {
    const screen = await render(page({ list: undefined, items: undefined }));
    await expect.element(screen.getByRole('status')).toHaveTextContent('Loading list…');
  });

  test('explains a list that isn’t there and links back', async () => {
    const screen = await render(page({ list: undefined, loadError: problem(404, 'NOT_FOUND'), backHref: '/shopping' }));
    await expect.element(screen.getByRole('alert')).toMatchTextContent(/doesn’t exist, or it isn’t shared with you/);
    await expect.element(screen.getByRole('link', { name: '← All lists' })).toHaveAttribute('href', '/shopping');
  });
});
