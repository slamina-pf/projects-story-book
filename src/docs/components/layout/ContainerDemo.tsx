import { useEffect, useRef, useState } from 'react';

// Docs-only: renders an element with the given container classes and shows its live width.

export interface ContainerDemoProps {
  /** Tailwind classes of the container being demonstrated */
  className: string;
  /** What it replaces in Bootstrap */
  bootstrap: string;
}

export const ContainerDemo = ({ className, bootstrap }: ContainerDemoProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; maxWidth: string } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setSize({ width: Math.round(el.getBoundingClientRect().width), maxWidth: getComputedStyle(el).maxWidth });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="my-4 rounded-lg bg-secondary-bg-subtle py-3 font-sans">
      <div ref={ref} className={className}>
        <div className="rounded-md border border-dashed border-primary-border bg-primary-bg-subtle px-3 py-2 text-sm text-primary-fg">
          <code className="font-semibold">{className}</code>
          <span className="text-secondary-fg"> · replaces Bootstrap </span>
          <code>{bootstrap}</code>
          <div data-testid="container-size" className="mt-1 font-mono text-xs">
            {size ? `width ${size.width}px · max-width ${size.maxWidth}` : 'measuring…'}
          </div>
        </div>
      </div>
    </div>
  );
};
