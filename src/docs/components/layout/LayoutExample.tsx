import { indentHtml } from './indentHtml';

// Docs-only: a live layout example next to its code. The markup is a single HTML string that is
// both rendered and shown, so the example and its code can never drift apart. Tailwind generates
// the classes because they appear literally in the MDX/TSX source.

/**
 * Every innermost <div> of an example is painted as a "cell" (theme colors, padding), so the example
 * code itself only contains the layout classes being demonstrated.
 */
const cellStyles = [
  '[&_div:not(:has(div))]:rounded-md',
  '[&_div:not(:has(div))]:border',
  '[&_div:not(:has(div))]:border-primary-border',
  '[&_div:not(:has(div))]:bg-primary-bg-subtle',
  '[&_div:not(:has(div))]:px-3',
  '[&_div:not(:has(div))]:py-2',
  '[&_div:not(:has(div))]:font-mono',
  '[&_div:not(:has(div))]:text-xs',
  '[&_div:not(:has(div))]:text-primary-fg',
  // Nested grids get a subtle frame so the nesting is visible
  '[&_div:has(div)_div:has(div)]:rounded-md',
  '[&_div:has(div)_div:has(div)]:bg-secondary-bg-subtle',
  '[&_div:has(div)_div:has(div)]:p-2'
].join(' ');

export interface LayoutExampleProps {
  /** Tailwind markup, rendered live and shown as code */
  html: string;
  /** The Bootstrap 6 markup it replaces, shown for comparison */
  bootstrap?: string;
  /** Show the markup as-is, without painting the innermost divs as grid cells (for content examples) */
  plain?: boolean;
}

export const LayoutExample = ({ html, bootstrap, plain = false }: LayoutExampleProps) => (
  <figure className="my-6 overflow-hidden rounded-lg border border-gray-200 font-sans">
    <div
      data-testid="layout-example-live"
      className={plain ? 'bg-background p-4 text-foreground' : `bg-white p-4 text-sm text-gray-900 ${cellStyles}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
    <figcaption className={`grid border-t border-gray-200 bg-gray-50 ${bootstrap ? 'md:grid-cols-2' : ''}`}>
      {bootstrap && (
        <div className="min-w-0 border-b border-gray-200 md:border-r md:border-b-0">
          <div className="px-4 pt-3 text-xs font-semibold tracking-wide text-gray-600 uppercase">Bootstrap 6</div>
          <pre className="m-0 overflow-x-auto px-4 py-3 text-xs text-gray-700">
            <code>{indentHtml(bootstrap)}</code>
          </pre>
        </div>
      )}
      <div className="min-w-0">
        <div className="px-4 pt-3 text-xs font-semibold tracking-wide text-gray-600 uppercase">Tailwind</div>
        <pre className="m-0 overflow-x-auto px-4 py-3 text-xs text-gray-900">
          <code>{indentHtml(html)}</code>
        </pre>
      </div>
    </figcaption>
  </figure>
);
