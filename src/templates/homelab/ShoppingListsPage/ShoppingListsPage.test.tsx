import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { problem, sampleAdmin, sampleAdultMe, sampleMembers, sampleShoppingLists } from '../shared/fixtures';
import { ShoppingListsPage, type ShoppingListsPageProps } from './ShoppingListsPage';

const page = (props: Partial<ShoppingListsPageProps> = {}) => (
  <ShoppingListsPage user={sampleAdultMe} lists={sampleShoppingLists} members={sampleMembers} listHref={(id) => `/shopping/${id}`} {...props} />
);

describe('ShoppingListsPage', () => {
  test('links to each list with what is left, who made it and who sees it', async () => {
    const screen = await render(page());
    const family = screen.getByRole('link', { name: /Súper/ });
    await expect.element(family).toHaveAttribute('href', '/shopping/l1');
    await expect.element(family).toMatchTextContent(/5 to buy · Created by Mamá/);
    await expect.element(screen.getByRole('link', { name: /Cumpleaños/ })).toMatchTextContent(/1 to buy.*Shared/);
    await expect.element(screen.getByRole('link', { name: /Farmacia/ })).toMatchTextContent(/Empty.*Private/);
  });

  test('says when everything on a list was bought', async () => {
    const screen = await render(page({ lists: [{ ...sampleShoppingLists[0], open_items: 0 }] }));
    await expect.element(screen.getByRole('link', { name: /Súper/ })).toMatchTextContent(/All done/);
  });

  test('creates a family list by default, with the name trimmed', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ create: { onSubmit } }));
    await screen.getByRole('button', { name: 'New list' }).click();
    await screen.getByLabelText('List name').fill('  Mercado ');
    await screen.getByRole('button', { name: 'Create list' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Mercado', visibility: 'FAMILY' });
  });

  test('shares with chosen people, without offering guests, deactivated members or oneself', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ create: { onSubmit } }));
    await screen.getByRole('button', { name: 'New list' }).click();
    await screen.getByLabelText('List name').fill('Regalos');
    await screen.getByRole('radio', { name: 'Only some people' }).click();
    await expect.element(screen.getByRole('checkbox', { name: 'Leo' })).toBeInTheDocument();
    await expect.element(screen.getByRole('checkbox', { name: /Abuela/ })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('checkbox', { name: 'Sofía' })).not.toBeInTheDocument();

    await screen.getByRole('button', { name: 'Create list' }).click();
    await expect.element(screen.getByText('Choose at least one person.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await screen.getByRole('checkbox', { name: 'Mamá' }).click();
    await screen.getByRole('button', { name: 'Create list' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Regalos', visibility: 'SHARED', shared_with: [sampleAdmin.id] });
  });

  test('can’t share when there is nobody to share with', async () => {
    const screen = await render(page({ members: [], create: { onSubmit: vi.fn() } }));
    await screen.getByRole('button', { name: 'New list' }).click();
    await expect.element(screen.getByRole('radio', { name: 'Only some people' })).toBeDisabled();
  });

  test('requires a name and closes on Cancel', async () => {
    const onSubmit = vi.fn();
    const screen = await render(page({ create: { onSubmit } }));
    await screen.getByRole('button', { name: 'New list' }).click();
    await screen.getByRole('button', { name: 'Create list' }).click();
    await expect.element(screen.getByText('Enter a name for the list.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Cancel' }).click();
    await expect.element(screen.getByLabelText('List name')).not.toBeInTheDocument();
  });

  test('shows the API’s field errors and disables the button while creating', async () => {
    const error = problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'name', message: 'Too long.' }] });
    const screen = await render(page({ create: { onSubmit: vi.fn(), error, submitting: true } }));
    await screen.getByRole('button', { name: 'New list' }).click();
    await expect.element(screen.getByText('Too long.')).toBeInTheDocument();
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled();
  });

  test('hides “New list” without shopping.write', async () => {
    const screen = await render(page({ user: { ...sampleAdultMe, permissions: ['shopping.read'] }, create: { onSubmit: vi.fn() }, lists: [] }));
    await expect.element(screen.getByText('No lists yet.')).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'New list' })).not.toBeInTheDocument();
  });

  test('loads more, and shows notices and errors', async () => {
    const onLoadMore = vi.fn();
    const screen = await render(page({ hasMore: true, onLoadMore, notice: 'That list was deleted.', error: problem(503, 'SERVICE_UNAVAILABLE') }));
    await screen.getByRole('button', { name: 'Show more lists' }).click();
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    await expect.element(screen.getByText('That list was deleted.')).toBeInTheDocument();
    await expect.element(screen.getByText(/unavailable right now/)).toBeInTheDocument();
    await screen.rerender(page({ hasMore: true, onLoadMore, loading: true }));
    await expect.element(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
  });

  test('says when lists are loading', async () => {
    const screen = await render(page({ lists: [], loading: true }));
    await expect.element(screen.getByText('Loading lists…')).toBeInTheDocument();
  });

  test('renders links with linkAs', async () => {
    const RouterLink = ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="yes" {...rest}>
        {children}
      </a>
    );
    const screen = await render(page({ linkAs: RouterLink }));
    await expect.element(screen.getByRole('link', { name: /Súper/ })).toHaveAttribute('data-router', 'yes');
  });
});
