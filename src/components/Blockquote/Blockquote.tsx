import type { ReactNode } from 'react';

export interface BlockquoteProps {
  /** The quoted text */
  children: ReactNode;
  /** Who said it, shown under the quote after an em dash */
  footer?: ReactNode;
  /** Title of the source work, shown after the footer in a <cite> */
  cite?: string;
  /** Text alignment */
  align?: 'start' | 'center' | 'end';
}

// Bootstrap 6 .blockquote: flex column, gap spacer/2 (.5rem), padding-inline-start spacer (1rem),
// font-size md, .25rem inline-start border in the border color.
// .blockquote-footer: font-size sm, color fg-3, "— " before it.
const alignClasses: Record<NonNullable<BlockquoteProps['align']>, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end'
};

export const Blockquote = ({ children, footer, cite, align = 'start' }: BlockquoteProps) => {
  return (
    <figure
      className={[
        'm-0 flex flex-col gap-2 border-s-4 border-border ps-4 font-sans text-md text-foreground',
        alignClasses[align]
      ].join(' ')}
    >
      <blockquote className="m-0">{children}</blockquote>
      {(footer || cite) && (
        <figcaption className="text-sm text-fg-3">
          <span aria-hidden="true">{'— '}</span>
          {footer}
          {footer && cite && ' in '}
          {cite && <cite title={cite}>{cite}</cite>}
        </figcaption>
      )}
    </figure>
  );
};
