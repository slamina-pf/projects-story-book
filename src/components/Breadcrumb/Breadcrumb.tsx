export interface BreadcrumbItem {
  /** Visible text for this crumb */
  label: string;
  /** Link target; ignored on the last item, which always renders as plain text */
  href?: string;
}

export interface BreadcrumbProps {
  /** Ordered list of crumbs, from root to current page */
  items: BreadcrumbItem[];
}

export const Breadcrumb = ({ items }: BreadcrumbProps) => {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 font-sans text-sm text-gray-500 dark:text-gray-400">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {!isLast && item.href ? (
                <a href={item.href} className="hover:text-gray-700 hover:underline dark:hover:text-gray-200">
                  {item.label}
                </a>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? 'font-medium text-gray-900 dark:text-gray-100' : undefined}
                >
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
