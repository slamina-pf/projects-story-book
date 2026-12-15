import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { problem, sampleSessions } from '../shared/fixtures';
import { DevicesPage } from './DevicesPage';

const handlers = () => ({ onSignOutDevice: vi.fn(), onSignOutHere: vi.fn(), onLoadMore: vi.fn() });

describe('DevicesPage', () => {
  test('lists each session as a table row with a readable device name', async () => {
    const screen = await render(<DevicesPage sessions={sampleSessions} {...handlers()} />);
    await expect.element(screen.getByRole('table', { name: 'Devices signed in to your account' })).toBeInTheDocument();
    await expect.element(screen.getByRole('rowheader', { name: /Firefox on Linux/ })).toBeInTheDocument();
    await expect.element(screen.getByRole('rowheader', { name: /Safari on iPhone/ })).toBeInTheDocument();
    await expect.element(screen.getByRole('rowheader', { name: /PostmanRuntime/ })).toBeInTheDocument();
  });

  test('marks only the current session as this device', async () => {
    const screen = await render(<DevicesPage sessions={sampleSessions} {...handlers()} />);
    await expect.element(screen.getByRole('rowheader', { name: /Firefox on Linux/ })).toMatchTextContent('This device');
    expect(screen.getByText('This device').elements()).toHaveLength(1);
  });

  test('signs out another device by id, once', async () => {
    const props = handlers();
    const screen = await render(<DevicesPage sessions={sampleSessions} {...props} />);
    await screen.getByRole('row', { name: /Safari on iPhone/ }).getByRole('button', { name: 'Sign out' }).click();
    expect(props.onSignOutDevice).toHaveBeenCalledTimes(1);
    expect(props.onSignOutDevice).toHaveBeenCalledWith(sampleSessions[1].id);
    expect(props.onSignOutHere).not.toHaveBeenCalled();
  });

  test('signs out this device with its own button', async () => {
    const props = handlers();
    const screen = await render(<DevicesPage sessions={sampleSessions} {...props} />);
    await screen.getByRole('button', { name: 'Sign out here' }).click();
    expect(props.onSignOutHere).toHaveBeenCalledTimes(1);
    expect(props.onSignOutDevice).not.toHaveBeenCalled();
  });

  test('disables the button of the session being signed out', async () => {
    const screen = await render(<DevicesPage sessions={sampleSessions} {...handlers()} pendingId={sampleSessions[1].id} />);
    await expect.element(screen.getByRole('row', { name: /Safari on iPhone/ }).getByRole('button')).toBeDisabled();
    await expect.element(screen.getByRole('row', { name: /PostmanRuntime/ }).getByRole('button')).toBeEnabled();
  });

  test('shows “Show more devices” only when there are more pages', async () => {
    const props = handlers();
    const screen = await render(<DevicesPage sessions={sampleSessions} {...props} />);
    await expect.element(screen.getByRole('button', { name: 'Show more devices' })).not.toBeInTheDocument();
    await screen.rerender(<DevicesPage sessions={sampleSessions} {...props} hasMore />);
    await screen.getByRole('button', { name: 'Show more devices' }).click();
    expect(props.onLoadMore).toHaveBeenCalledTimes(1);
  });

  test('disables loading more while a page loads', async () => {
    const screen = await render(<DevicesPage sessions={sampleSessions} {...handlers()} hasMore loading />);
    await expect.element(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
  });

  test('shows an empty state and a loading state without a table', async () => {
    const screen = await render(<DevicesPage sessions={[]} {...handlers()} />);
    await expect.element(screen.getByText('No signed-in devices.')).toBeInTheDocument();
    await expect.element(screen.getByRole('table')).not.toBeInTheDocument();
    await screen.rerender(<DevicesPage sessions={[]} {...handlers()} loading />);
    await expect.element(screen.getByText('Loading devices…')).toBeInTheDocument();
  });

  test('shows an alert for an error, and none without one', async () => {
    const screen = await render(<DevicesPage sessions={sampleSessions} {...handlers()} />);
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
    await screen.rerender(<DevicesPage sessions={sampleSessions} {...handlers()} error={problem(404, 'NOT_FOUND')} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('That device was already signed out.');
  });
});
