import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { Alert } from './Alert';

describe('Alert', () => {
  test('renders the message inside an alert region', async () => {
    const screen = await render(<Alert message="Changes saved" />);

    const alert = screen.getByRole('alert');
    await expect.element(alert).toBeVisible();
    await expect.element(alert).toMatchTextContent('Changes saved');
  });

  test('has no dismiss button when onClose is not provided', async () => {
    const screen = await render(<Alert message="Changes saved" />);

    await expect.element(screen.getByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();
  });

  test('shows a dismiss button that calls onClose once', async () => {
    const onClose = vi.fn();
    const screen = await render(<Alert message="Changes saved" onClose={onClose} />);

    await screen.getByRole('button', { name: 'Dismiss' }).click();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test.each(['primary', 'secondary', 'success', 'danger', 'warning', 'info'] as const)(
    'renders the %s variant',
    async (variant) => {
      const screen = await render(<Alert message="Hello" variant={variant} />);
      await expect.element(screen.getByRole('alert')).toMatchTextContent('Hello');
    }
  );

  test('heading, icon and additional content', async () => {
    const screen = await render(
      <Alert variant="success" heading="Well done!" icon={<svg data-testid="icon" />} message="You read this message.">
        <p>
          More details and <a href="#more">a link</a>.
        </p>
      </Alert>
    );
    const alert = screen.getByRole('alert');

    await expect.element(alert).toMatchTextContent('Well done!');
    await expect.element(alert).toMatchTextContent('More details and a link.');
    expect(screen.getByTestId('icon').element().closest('[aria-hidden=true]')).not.toBeNull();
    expect(getComputedStyle(screen.getByRole('link').element()).fontWeight).toBe('600');
  });

  test.each(['accent', 'inverse'] as const)('supports the %s theme color', async (variant) => {
    const screen = await render(<Alert message="Hi" variant={variant} />);
    await expect.element(screen.getByRole('alert')).toBeVisible();
  });
});
