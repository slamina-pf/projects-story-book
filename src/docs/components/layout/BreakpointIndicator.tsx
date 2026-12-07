import { breakpointLabels } from '../../../tokens/layout';

// Docs-only: shows which breakpoint tier is active, using nothing but Tailwind's responsive
// variants (each label is visible only within its own tier).

export const BreakpointIndicator = () => (
  <p
    aria-live="polite"
    className="my-4 inline-flex items-center gap-2 rounded-full border border-primary-border bg-primary-bg-subtle px-4 py-2 font-sans text-sm text-primary-fg"
  >
    Current breakpoint:
    <strong data-tier="xs" className="sm:hidden">xs · {breakpointLabels.xs} (&lt; 576px)</strong>
    <strong data-tier="sm" className="hidden sm:inline md:hidden">sm · {breakpointLabels.sm} (≥ 576px)</strong>
    <strong data-tier="md" className="hidden md:inline lg:hidden">md · {breakpointLabels.md} (≥ 768px)</strong>
    <strong data-tier="lg" className="hidden lg:inline xl:hidden">lg · {breakpointLabels.lg} (≥ 1024px)</strong>
    <strong data-tier="xl" className="hidden xl:inline 2xl:hidden">xl · {breakpointLabels.xl} (≥ 1280px)</strong>
    <strong data-tier="2xl" className="hidden 2xl:inline">2xl · {breakpointLabels['2xl']} (≥ 1536px)</strong>
  </p>
);
