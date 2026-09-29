import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonProps } from '../Button/Button';

export interface DropdownItem {
  /** Visible text for this menu item */
  label: string;
  /** Link target; renders as a link instead of a button when set */
  href?: string;
  /** Click handler for action items (ignored when href is set) */
  onClick?: () => void;
}

export interface DropdownProps {
  /** Text shown on the trigger button */
  label: string;
  /** Visual variant of the trigger button */
  variant?: ButtonProps['variant'];
  /** Menu items shown when open */
  items: DropdownItem[];
}

export const Dropdown = ({ label, variant = 'primary', items }: DropdownProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <Button
        label={label}
        variant={variant}
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup="menu"
        aria-expanded={open}
      />
      {open && (
        <ul
          role="menu"
          className="absolute left-0 z-10 mt-2 min-w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          {items.map((item, index) =>
            item.href ? (
              <li key={`${item.label}-${index}`} role="none">
                <a
                  role="menuitem"
                  href={item.href}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ) : (
              <li key={`${item.label}-${index}`} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  onClick={() => {
                    item.onClick?.();
                    setOpen(false);
                  }}
                >
                  {item.label}
                </button>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
};
