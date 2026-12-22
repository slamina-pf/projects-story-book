import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { problem, sampleAvatarUrl, sampleMembers } from '../shared/fixtures';
import { MembersPage } from './MembersPage';

const memberHref = (id: string) => `/members/${id}`;

describe('MembersPage', () => {
  test('lists each member as a row linking to their page', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} />);
    await expect.element(screen.getByRole('table', { name: 'Members of your family' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: /Leo/ })).toHaveAttribute('href', `/members/${sampleMembers[2].id}`);
    expect(screen.getByRole('row').elements()).toHaveLength(sampleMembers.length + 1);
  });

  test('shows role and status, including deactivated members', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} />);
    const abuela = screen.getByRole('row', { name: /Abuela/ });
    await expect.element(abuela).toMatchTextContent('Guest');
    await expect.element(abuela).toMatchTextContent('Deactivated');
  });

  test('has no “Add member” button without canAddMember', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} />);
    await expect.element(screen.getByRole('link', { name: /Leo/ })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Add member' })).not.toBeInTheDocument();
  });

  test('links “Add member” to addMemberHref when canAddMember is set', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} canAddMember addMemberHref="/family/add" />);
    await expect.element(screen.getByRole('link', { name: 'Add member' })).toHaveAttribute('href', '/family/add');
  });

  test('loads more once when the API has another page', async () => {
    const onLoadMore = vi.fn();
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} hasMore onLoadMore={onLoadMore} />);
    await screen.getByRole('button', { name: 'Show more members' }).click();
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  test('has no “Show more” button on the last page', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} onLoadMore={vi.fn()} />);
    await expect.element(screen.getByRole('link', { name: /Leo/ })).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Show more members' })).not.toBeInTheDocument();
  });

  test('disables “Show more” while a page is loading', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} hasMore loading onLoadMore={vi.fn()} />);
    await expect.element(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
  });

  test('shows a loading state before the first page', async () => {
    const screen = await render(<MembersPage members={[]} memberHref={memberHref} loading />);
    await expect.element(screen.getByText('Loading members…')).toBeInTheDocument();
  });

  test('shows an empty state without members', async () => {
    const screen = await render(<MembersPage members={[]} memberHref={memberHref} />);
    await expect.element(screen.getByText('No members yet.')).toBeInTheDocument();
  });

  test('shows API errors as an alert', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} error={problem(400, 'INVALID_CURSOR')} />);
    await expect.element(screen.getByRole('alert')).toHaveTextContent('The list changed. Reload the page to see every member.');
  });

  test('renders member links with linkAs', async () => {
    const RouterLink = ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="yes" {...rest}>
        {children}
      </a>
    );
    const screen = await render(<MembersPage members={sampleMembers} memberHref={memberHref} linkAs={RouterLink} />);
    await expect.element(screen.getByRole('link', { name: /Leo/ })).toHaveAttribute('data-router', 'yes');
  });

  test('shows each member’s picture, or their initials', async () => {
    const screen = await render(<MembersPage members={sampleMembers} memberHref={(id) => `/members/${id}`} avatarUrl={sampleAvatarUrl} />);
    const leo = sampleMembers.find((m) => m.avatar_file_id)!;
    const srcs = [...screen.container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(srcs).toEqual([sampleAvatarUrl(leo.avatar_file_id!)]);
    await expect.element(screen.getByRole('link', { name: /Leo/ })).toBeInTheDocument();
  });
});
