import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { Blockquote } from './Blockquote';

describe('Blockquote', () => {
  test('renders the quote in a blockquote inside a figure', async () => {
    const screen = await render(<Blockquote>To be or not to be.</Blockquote>);

    const figure = screen.getByRole('figure');
    await expect.element(figure).toBeVisible();
    const quote = screen.container.querySelector('figure > blockquote')!;
    expect(quote.textContent).toBe('To be or not to be.');
  });

  test('has no caption when there is no footer or source', async () => {
    const screen = await render(<Blockquote>Quote</Blockquote>);

    expect(screen.container.querySelector('figcaption')).toBeNull();
  });

  test('shows the footer and the source title in a cite, after an em dash', async () => {
    const screen = await render(
      <Blockquote footer="Someone famous" cite="Source Title">
        Quote
      </Blockquote>
    );
    const caption = screen.container.querySelector('figcaption')!;

    expect(caption.textContent).toBe('— Someone famous in Source Title');
    const cite = caption.querySelector('cite')!;
    expect(cite.textContent).toBe('Source Title');
    expect(cite.getAttribute('title')).toBe('Source Title');
  });

  test('names the figure after its caption', async () => {
    const screen = await render(<Blockquote footer="Someone famous">Quote</Blockquote>);

    await expect.element(screen.getByRole('figure', { name: /Someone famous/ })).toBeVisible();
  });

  test('hides the decorative em dash from assistive technology', async () => {
    const screen = await render(<Blockquote footer="Someone famous">Quote</Blockquote>);

    expect(screen.container.querySelector('figcaption [aria-hidden="true"]')!.textContent).toBe('— ');
  });

  test('can show only a source title', async () => {
    const screen = await render(<Blockquote cite="Hamlet">Quote</Blockquote>);

    expect(screen.container.querySelector('figcaption')!.textContent).toBe('— Hamlet');
  });

  test.each(['start', 'center', 'end'] as const)('aligns the text %s', async (align) => {
    const screen = await render(
      <Blockquote align={align} footer="x">
        Quote
      </Blockquote>
    );

    expect(getComputedStyle(screen.container.querySelector('figure')!).textAlign).toBe(align);
  });

  test('has an inline-start border and padding', async () => {
    const screen = await render(<Blockquote>Quote</Blockquote>);
    const style = getComputedStyle(screen.container.querySelector('figure')!);

    expect(style.borderLeftWidth).toBe('4px');
    expect(style.paddingLeft).toBe('16px');
  });
});
