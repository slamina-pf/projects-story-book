import type { ReactNode } from 'react';
import {
  themeColorNames,
  themeColors,
  themeRoles,
  themeVar,
  toLabel,
  valueFor,
  type Mode,
  type ThemeColorName
} from '../../tokens/theme';
import { roleUtility, themeExamples } from './themeUtilities';

// Docs-only components for "Customize › Theme". Not part of the library's public API.
// Everything is styled with the theme's Tailwind utilities (bg-primary-bg-subtle, text-primary-fg, …),
// so each panel shows exactly what those classes resolve to in its mode.

export interface ModePanelProps {
  /** Which mode the panel forces for its contents */
  mode: Mode;
  children: ReactNode;
}

/**
 * Forces light (`data-theme="light"`) or dark (the `dark` class, as ThemeProvider sets on <html>) for its
 * subtree, painted with `bg-background text-foreground`.
 */
export const ModePanel = ({ mode, children }: ModePanelProps) => (
  <div
    role="group"
    aria-label={`${mode} mode`}
    {...(mode === 'light' ? { 'data-theme': 'light' } : {})}
    className={`${mode === 'dark' ? 'dark ' : ''}flex flex-col gap-4 rounded-lg border border-secondary-border bg-background p-4 font-sans text-foreground`}
  >
    <div className="text-xs font-semibold uppercase tracking-wide text-secondary-fg">{mode === 'light' ? 'Light' : 'Dark'}</div>
    {children}
  </div>
);

const Example = ({ kind, classes, label }: { kind: string; classes: string; label: string }) => (
  <div className="flex flex-col items-start gap-1">
    <span data-example={kind} className={classes}>
      {label}
    </span>
  </div>
);

/** The standard compositions of one theme color, each labelled with the Tailwind classes it uses. */
const ThemeExamples = ({ name }: { name: ThemeColorName }) => {
  const ex = themeExamples[name];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 text-[13px]">
        <Example kind="solid" label="Solid" classes={`${ex.solid} rounded-lg px-3 py-2 font-bold outline-3 outline-offset-2 outline-solid`} />
        <Example kind="subtle" label="Subtle" classes={`${ex.subtle} rounded-lg border px-3 py-2`} />
        <Example kind="muted" label="Muted" classes={`${ex.muted} rounded-lg px-3 py-2`} />
        <Example kind="text" label="Text on background" classes={`${ex.text} font-semibold`} />
      </div>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-mono text-[11px] text-secondary-fg">
        <dt>Solid</dt>
        <dd className="m-0">{ex.solid}</dd>
        <dt>Subtle</dt>
        <dd className="m-0">{ex.subtle}</dd>
        <dt>Muted</dt>
        <dd className="m-0">{ex.muted}</dd>
      </dl>
    </div>
  );
};

/** One swatch per role, labelled with its Tailwind utility and the palette value it maps to in this mode. */
const RoleChips = ({ name, mode }: { name: ThemeColorName; mode: Mode }) => (
  <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2 p-0">
    {themeRoles.map((role) => (
      <li key={role} aria-label={`${name} ${role}`} className="flex items-center gap-2 font-mono text-[11px] leading-tight">
        <span
          aria-hidden="true"
          className="inline-block h-5 w-5 shrink-0 rounded ring-1 ring-secondary-border ring-inset"
          style={{ backgroundColor: `var(${themeVar(name, role)})` }}
        />
        <span>
          <span className="font-semibold">{roleUtility(name, role)}</span>
          <br />
          <span className="text-secondary-fg">{toLabel(valueFor(themeColors[name].roles[role], mode))}</span>
        </span>
      </li>
    ))}
  </ul>
);

export interface ThemeColorPreviewProps {
  /** Theme color to preview */
  name: ThemeColorName;
}

/** The same markup rendered twice, side by side: once in light mode, once in dark mode. */
export const ThemeColorPreview = ({ name }: ThemeColorPreviewProps) => (
  <section aria-labelledby={`theme-${name}`} className="flex flex-col gap-2">
    <h3 id={`theme-${name}`} className="m-0 font-sans text-base font-semibold text-gray-900">
      {name} <span className="font-normal text-gray-600">· {themeColors[name].color} · {themeColors[name].description}</span>
    </h3>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {(['light', 'dark'] as const).map((mode) => (
        <ModePanel key={mode} mode={mode}>
          <ThemeExamples name={name} />
          <RoleChips name={name} mode={mode} />
        </ModePanel>
      ))}
    </div>
  </section>
);

export interface ThemeShowcaseProps {
  /** Theme colors to show; defaults to all of them */
  colors?: ThemeColorName[];
}

/** Every theme color, each in light and dark mode. */
export const ThemeShowcase = ({ colors = themeColorNames }: ThemeShowcaseProps) => (
  <div className="flex flex-col gap-8">
    {colors.map((name) => (
      <ThemeColorPreview key={name} name={name} />
    ))}
  </div>
);
