import type { ElementType, ReactNode } from 'react';
import { focusRingClasses } from '../variantStyles';

/** One destination in the Sidebar. */
export interface SidebarItem {
  /** Visible text (on narrow screens it's the accessible name and tooltip of the icon) */
  label: string;
  /** Link target */
  href: string;
  /** Icon before the label; give it `aria-hidden="true"` */
  icon: ReactNode;
  /** The page being shown: highlighted and marked `aria-current="page"` */
  current?: boolean;
}

/** The app's name and mark, at the top of the Sidebar. */
export interface SidebarBrand {
  /** App name */
  label: string;
  /** Logo or icon; give it `aria-hidden="true"` */
  icon: ReactNode;
  /** Link target, usually the home page */
  href?: string;
}

export interface SidebarProps {
  /** Navigation destinations, top to bottom (left to right in the mobile tab bar) */
  items: SidebarItem[];
  /** App name and mark */
  brand?: SidebarBrand;
  /** Content pinned to the bottom of the sidebar (the top bar on mobile), e.g. the account and settings */
  footer?: ReactNode;
  /** Accessible name of the navigation landmark */
  label?: string;
  /** Element or component that renders links, e.g. Next.js `Link`. Receives `href`, `className`, `title`, `aria-current` and `children` */
  linkAs?: ElementType;
  /** The page content, laid out next to the sidebar */
  children: ReactNode;
}

/*
 * App navigation in the style of X/Twitter:
 * - lg and up: a 16rem column with icon and label;
 * - md: a 4.5rem icon rail (labels become the accessible name and a tooltip);
 * - below md: a top bar (brand + footer) and a bottom tab bar (the items).
 */
const itemClasses = [
  'flex items-center justify-center gap-4 rounded-full p-3 font-sans text-lg no-underline transition-colors',
  'lg:justify-start lg:pr-6',
  'text-foreground hover:bg-surface-2',
  focusRingClasses
].join(' ');

export const Sidebar = ({ items, brand, footer, label = 'Main', linkAs: Link = 'a', children }: SidebarProps) => (
  <div className="min-h-dvh bg-background font-sans text-foreground">
    <aside className="md:fixed md:inset-y-0 md:left-0 md:flex md:w-[4.5rem] md:flex-col md:border-r md:border-border md:px-2 md:py-3 lg:w-64 lg:px-3">
      {(brand || footer) && (
        <div className="max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:z-10 max-md:flex max-md:h-14 max-md:items-center max-md:justify-between max-md:border-b max-md:border-border max-md:bg-background max-md:px-3 md:contents">
          {brand && (
            <Link
              href={brand.href ?? '/'}
              title={brand.label}
              className={['flex items-center gap-3 rounded-full p-2 text-xl font-medium text-heading no-underline md:justify-center md:p-3 lg:justify-start', focusRingClasses].join(' ')}
            >
              <span className="flex size-7 items-center justify-center">{brand.icon}</span>
              <span className="md:max-lg:sr-only">{brand.label}</span>
            </Link>
          )}
          {footer && <div className="flex items-center gap-2 md:order-last md:mt-auto md:flex-col md:items-stretch">{footer}</div>}
        </div>
      )}
      <nav
        aria-label={label}
        className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:border-t max-md:border-border max-md:bg-background md:mt-2"
      >
        <ul className="m-0 flex list-none p-0 max-md:h-16 max-md:items-center max-md:justify-around md:flex-col md:gap-1">
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`}>
              <Link
                href={item.href}
                title={item.label}
                aria-current={item.current ? 'page' : undefined}
                className={[itemClasses, item.current ? 'font-bold' : 'font-normal'].join(' ')}
              >
                <span className="flex size-7 items-center justify-center">{item.icon}</span>
                <span className="max-lg:sr-only">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
    <div className="max-md:pt-14 max-md:pb-16 md:pl-[4.5rem] lg:pl-64">{children}</div>
  </div>
);
