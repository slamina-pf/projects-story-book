import type { ReactNode } from 'react';
import { focusRingClasses } from '../variantStyles';

export interface BreadcrumbItem {
  /** Visible text for this crumb */
  label: string;
  /** Link target; ignored on the last item, which always renders as plain text */
  href?: string;
}

export interface BreadcrumbProps {
  /** Ordered list of crumbs, from root to current page */
  items: BreadcrumbItem[];
  /** Divider between crumbs: Bootstrap's chevron (default) or your own text/icon, e.g. "/" */
  divider?: 'chevron' | ReactNode;
}

/*
 * Bootstrap 6 breadcrumb (scss/_breadcrumb.scss): links are padded targets (.25rem .75rem, min-height
 * 2.25rem, radius .75rem) in fg-3, hover fg-2 on bg-1, current page fg-1; dividers are a small chevron
 * in fg-4 with .1875rem margin, hidden from assistive technology.
 */
const Chevron = () => (
  <svg viewBox="0 0 8 16" className="h-3 w-1.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 2l4 6-4 6" />
  </svg>
);

const crumbClasses = 'relative flex min-h-9 items-center rounded-xl px-3 py-1';

export const Breadcrumb = ({ items, divider = 'chevron' }: BreadcrumbProps) => {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="m-0 flex list-none flex-wrap items-center p-0 font-sans text-fg-3">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center">
              {index > 0 && (
                <span aria-hidden="true" className="mx-[0.1875rem] flex items-center text-fg-4">
                  {divider === 'chevron' ? <Chevron /> : divider}
                </span>
              )}
              {!isLast && item.href ? (
                <a
                  href={item.href}
                  className={[crumbClasses, 'text-fg-3 no-underline transition-colors hover:z-[2] hover:bg-surface-1 hover:text-fg-2', focusRingClasses].join(' ')}
                >
                  {item.label}
                </a>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={[crumbClasses, isLast ? 'text-fg-1' : 'text-fg-3'].join(' ')}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
