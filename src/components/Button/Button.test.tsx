import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from './Button';

/** The palette focus color (blue-600), resolved to the browser's computed form. */
const focusColor = () => {
  const probe = document.createElement('span');
  probe.style.color = 'var(--color-blue-600)';
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

const expectFocusRing = async (el: Element) => {
  const style = getComputedStyle(el);
  expect(style.outlineStyle).not.toBe('none');
  expect(parseFloat(style.outlineWidth)).toBeGreaterThan(0);
  // poll: `transition-colors` animates the outline color into place
  await expect.poll(() => getComputedStyle(el).outlineColor).toBe(focusColor());
};

describe('Button', () => {
  test('renders a button with its label as the accessible name', async () => {
    const screen = await render(<Button label="Save" />);

    const button = screen.getByRole('button', { name: 'Save' });
    await expect.element(button).toBeVisible();
    await expect.element(button).toHaveAttribute('type', 'button');
  });

  test('calls onClick once when clicked', async () => {
    const onClick = vi.fn();
    const screen = await render(<Button label="Save" onClick={onClick} />);

    await screen.getByRole('button', { name: 'Save' }).click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('is reachable with Tab and activated with Enter and Space', async () => {
    const onClick = vi.fn();
    const screen = await render(<Button label="Save" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Save' });

    await userEvent.tab();
    await expect.element(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test('shows a visible focus ring in the palette focus color on keyboard focus', async () => {
    const screen = await render(<Button label="Save" />);
    const button = screen.getByRole('button', { name: 'Save' });

    await userEvent.tab();
    await expect.element(button).toHaveFocus();

    await expectFocusRing(button.element());
  });

  test('passes disclosure ARIA attributes through to the button', async () => {
    const screen = await render(<Button label="Menu" aria-haspopup="menu" aria-expanded={false} />);

    const button = screen.getByRole('button', { name: 'Menu' });
    await expect.element(button).toHaveAttribute('aria-haspopup', 'menu');
    await expect.element(button).toHaveAttribute('aria-expanded', 'false');
  });

  test.each(['primary', 'secondary', 'success', 'danger', 'warning', 'info'] as const)(
    'renders the %s variant',
    async (variant) => {
      const screen = await render(<Button label="Save" variant={variant} />);
      await expect.element(screen.getByRole('button', { name: 'Save' })).toBeVisible();
    }
  );

  describe('Bootstrap 6 features', () => {
    const css = (color: string) => {
      const probe = document.createElement('span');
      probe.style.color = color;
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };

    test.each(['solid', 'outline', 'subtle', 'text', 'link'] as const)('%s appearance renders an accessible button', async (appearance) => {
      const screen = await render(<Button label="Save" appearance={appearance} />);
      await expect.element(screen.getByRole('button', { name: 'Save' })).toBeVisible();
    });

    test('outline uses the theme border and fg-emphasis text', async () => {
      const screen = await render(<Button label="Save" variant="danger" appearance="outline" />);
      // The pointer may still rest where an earlier test's element was: make sure we see the non-hover colors
      await userEvent.unhover(screen.getByRole('button'));
      const s = getComputedStyle(screen.getByRole('button').element());

      await expect.poll(() => s.borderTopColor).toBe(css('var(--color-danger-border)'));
      await expect.poll(() => s.color).toBe(css('var(--color-danger-fg-emphasis)'));
    });

    test.each([
      ['xsmall', '24px'],
      ['small', '32px'],
      ['medium', '38px'],
      ['large', '44px']
    ] as const)('%s size has Bootstrap min-height %s', async (size, minHeight) => {
      const screen = await render(<Button label="Save" size={size} />);
      expect(getComputedStyle(screen.getByRole('button').element()).minHeight).toBe(minHeight);
    });

    test('icon-only buttons are square and keep the label as their accessible name', async () => {
      const screen = await render(<Button label="Settings" icon={<svg />} iconOnly />);
      const button = screen.getByRole('button', { name: 'Settings' });
      const rect = button.element().getBoundingClientRect();

      expect(button.element().textContent).toBe('');
      expect(rect.width).toBeCloseTo(rect.height, 0);
    });

    test('pressed sets aria-pressed (toggle button)', async () => {
      const screen = await render(<Button label="Bold" pressed />);
      await expect.element(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    });

    test('disabled buttons cannot be clicked', async () => {
      const onClick = vi.fn();
      const screen = await render(<Button label="Save" disabled onClick={onClick} />);

      await expect.element(screen.getByRole('button')).toBeDisabled();
      expect(getComputedStyle(screen.getByRole('button').element()).opacity).toBe('0.65');
    });

    test('href renders a link styled as a button; disabled links are not focusable', async () => {
      const screen = await render(
        <div>
          <Button label="Docs" href="/docs" />
          <Button label="Gone" href="/gone" disabled />
        </div>
      );

      await expect.element(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
      const gone = screen.getByText('Gone').element();
      expect(gone.getAttribute('aria-disabled')).toBe('true');
      expect(gone.getAttribute('tabindex')).toBe('-1');
      expect(gone.hasAttribute('href')).toBe(false);
    });

    test('fullWidth stretches to the parent', async () => {
      const screen = await render(
        <div style={{ width: 300 }}>
          <Button label="Continue" fullWidth />
        </div>
      );
      expect(screen.getByRole('button').element().getBoundingClientRect().width).toBe(300);
    });

    test.each(['accent', 'inverse'] as const)('supports the %s theme color', async (variant) => {
      const screen = await render(<Button label="Save" variant={variant} />);
      await expect.element(screen.getByRole('button')).toBeVisible();
    });
  });
});

