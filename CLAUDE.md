# projects-story-book

React 19 + TypeScript component library for the store-online project. Components are documented in Storybook 10 and published to GitHub Packages as `@slamina-pf/projects-story-book`. Styling uses Tailwind CSS v4 with a class-based light/dark theme.

## Commands

- `npm run storybook`: Storybook dev server on http://localhost:6006 (this also serves the Storybook MCP endpoint at `/mcp`)
- `npm run build`: runs `tsc -b`, then the Vite library build into `dist/` (ESM + CJS + `.d.ts`)
- `npm run lint`: oxlint
- `npm test`: runs all tests in headless Chromium: the component test files (`unit` project) and every story (`storybook` project). Needs `npx playwright install chromium` once.
- `npm test -- src/components/<Name>`: runs one component's tests and stories
- `npm run test:unit`: runs only the `<Name>.test.tsx` files
- `npm run tokens`: regenerates all generated token CSS (`tokens:colors` → `src/styles/colors.css`, `tokens:theme` → `src/styles/theme.css`, `tokens:layout` → `src/styles/layout.css`, `tokens:typography` → `src/styles/typography.css`) after editing `src/tokens/*.ts`

Before calling component work done, run `npm run lint`, `npm test -- src/components/<Name>`, and `npm run build`.

## CI (GitHub Actions, see README › CI/CD)

- `.github/workflows/ci.yml` runs on every PR and push to `main`: `npm run ci` locally runs the same steps (lint, typecheck, `check:tokens`, tests, build, `check:dts`, build-storybook). Run it before pushing.
- `check:tokens` fails if generated token CSS is stale: never edit `src/styles/{colors,theme,layout,typography}.css`; edit `src/tokens/*.ts` and run `npm run tokens`.
- `check:dts` fails if published types import unshipped folders.
- Releases: `npm version <patch|minor|major>` + `git push --follow-tags` → `publish.yml` (CI first, tag must match `package.json`). Never push tags, publish, or push to `main` without the user asking.
- Storybook deploys to GitHub Pages from `main` (`pages.yml`). Dependabot PRs are grouped; CodeQL scans weekly.

## Project layout

- `src/components/<Name>/<Name>.tsx`: the component
- `src/components/<Name>/<Name>.stories.tsx`: its stories
- `src/components/<Name>/<Name>.test.tsx`: its tests (**required**, see Testing). Stories and tests are excluded from the `.d.ts` build.
- `src/templates/<app>/<Name>/`: app screens built from the components (see Templates)
- `src/test/setup.ts`: setup for the `unit` test project (loads the Tailwind styles)
- `src/index.ts`: the public API. Every public component **and** its prop types must be exported here.
- `src/theme/ThemeProvider.tsx`: `ThemeProvider` / `useTheme`. It toggles the `dark` class on `<html>`. The theme is read with `useSyncExternalStore` (server snapshot `'light'`), never during render, so server-rendered apps hydrate without a mismatch. `src/theme/themeScript.ts`: `themeScript`, an inline `<head>` script that sets `.dark` before the first paint in SSR apps.
- `src/styles/tailwind.css`: Tailwind entry. `dark:` is a custom variant bound to the `.dark` class, not `prefers-color-scheme`.
- `src/tokens/colors.ts`: the color palette (Bootstrap 6), the **single source of truth** for colors
- `src/styles/colors.css`: **generated** from `colors.ts` by `npm run tokens:colors`. Never edit it by hand.
- `src/tokens/theme.ts`: theme tokens (Bootstrap 6 theme: theme colors × roles, light and dark values)
- `src/styles/theme.css`: **generated** from `theme.ts` by `npm run tokens:theme`. Never edit it by hand.
- `src/tokens/layout.ts`: layout values (Bootstrap 6 breakpoints, container widths, gutter/spacer scale)
- `src/styles/layout.css`: **generated** from `layout.ts` by `npm run tokens:layout` (the `--breakpoint-*` variables and the `container` utility). Never edit it by hand.
- `src/tokens/typography.ts`: fonts, the type scale and heading recipes (Bootstrap 6). `src/styles/typography.css` is **generated** from it by `npm run tokens:typography`.
- `src/styles/reboot.css`: hand-written Bootstrap Reboot additions in Tailwind's `@layer base` (on top of Preflight)
- `src/styles/prose.css`: hand-written `@utility prose` (Bootstrap 6's `.prose`)
- `scripts/`: build-time scripts (token generation)
- `src/docs/`: Storybook docs pages for the **Customize** section (`customize/*.mdx`) and the **Layout** section (`layout/*.mdx`), the **Content** section (`content/*.mdx`), plus their docs-only components (`components/`) and helpers (`utils/`, e.g. `placeholderImage` for self-contained images). These are not part of the library and not exported.
- `.storybook/preview.tsx`: wraps every story in `ThemeProvider`, with a toolbar light/dark switch
- `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/App.css`: Vite dev harness only. They are not part of the library, so don't put component styles there.

## Component conventions

Follow the existing components (`Button`, `Alert`, `Menu`, `ButtonClose`, `Table`, the form controls) as the reference implementations.

- **Named arrow-function export**, no default export: `export const Badge = ({ ... }: BadgeProps) => { ... }`.
- **Props interface** named `<Name>Props`, exported, with a `/** JSDoc */` comment on every prop. Autodocs uses these comments as the prop descriptions.
- **Defaults in destructuring** (`variant = 'primary'`), not `defaultProps`.
- **Variants and sizes** are string-literal unions mapped to classes with a typed lookup table:
  ```ts
  const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = { ... };
  ```
- **Shared vocabulary:** reuse the existing union values so the API stays consistent:
  - variant (theme color): `ThemeVariant` = `'primary' | 'accent' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'inverse'` (Bootstrap 6's 8 theme colors; form controls use the first-6 `ControlVariant`)
  - appearance (style): `'solid' | 'outline' | 'subtle' | 'text'` (+ `'link'` for Button)
  - size: `'small' | 'medium' | 'large'` (default `'medium'`)
  - When a component forwards a variant to another component, type it by reference (`variant?: ButtonProps['variant']`).
- **Class composition:** an array of class strings joined with `.join(' ')`. There is no `clsx`/`cn` dependency, so don't add one without asking.
- **Never put two classes that set the same property on one element** (`border-transparent` + `border-border`, `w-full` + `w-[2.375rem]`): which one wins depends on Tailwind's output order, not on your class order. Choose one class in JS (`variant === 'x' ? 'a' : 'b'`), or use the `!` suffix when overriding a shared base class.
- **Class strings must not contain JS escape sequences or spaces inside arbitrary values.** Tailwind reads the *source text*, so `bg-[url(\"…\")]` never matches the runtime class. Percent-encode data URLs (`%20`, `%27`) and use `_` for spaces.
- **Tailwind only generates classes it can see written out in full.** Never build a class name with string interpolation or concatenation (`` `${prefix}:border-b` ``, `` `bg-${color}-500` ``): the class won't exist. Put every variant's full class string in a lookup table instead. For dynamic colors, use an inline `style` with `var(--color-…)`.
- **No outer margins on components.** The parent decides spacing (`gap-*`, `space-y-*`, or `prose`), even where Bootstrap adds `margin-bottom`.
- **Compose existing components** rather than duplicating them (for example, `Alert` uses `ButtonClose`, and `Menu` shares Button's classes).
- **List keys:** `` `${item.label}-${index}` `` as in `Breadcrumb`.
- **Effects:** register document listeners only while needed (`if (!open) return;`) and always clean them up.
- **Components must not import from `src/tokens/` or `src/docs/`.** Those folders aren't shipped in `dist/`, so the published types would break. (Stories and tests may import from them.) Define small types locally instead, for example `TableBreakpoint`.
- **Runtime dependencies:** `react`/`react-dom` are peer deps; `@floating-ui/react` is the one runtime dependency (positioning and menu/popover interactions). All are externalized in `vite.config.ts` and pre-bundled in `optimizeDeps` (otherwise tests load two Reacts). Ask before adding anything else to `dependencies`.
- **Floating things** (Menu, and later Tooltip, Popover, Combobox) use Floating UI: `useFloating` + `flip`/`shift`/`offset` + `autoUpdate`, the interaction hooks (`useClick`, `useDismiss`, `useRole`, `useListNavigation`, `useTypeahead`), `FloatingFocusManager`, and render in a `FloatingPortal`. The palette guard scans portalled `[role=menu]` panels too.

## Styling and theming

**Bootstrap → Tailwind.** The design tokens (Customize section in Storybook) are ported from Bootstrap 6, but **Tailwind is the library**. Bootstrap is only the source of the *values*. Everything ported from Bootstrap must become Tailwind:
- Values go into Tailwind `@theme` variables (`--color-*` and so on), generated from `src/tokens/*.ts`, so they produce real utilities (`bg-…`, `text-…`, `border-…`).
- Dark mode uses the `.dark` class / `dark:` variant, not `light-dark()`, `data-bs-theme` or `color-scheme`.
- Never add Bootstrap class names (`.btn-*`, `.theme-*`, `.alert`), `--bs-*` variables, Sass, or a parallel plain-CSS variable system that Tailwind doesn't know about.
- Each Customize docs page shows the Tailwind usage and a Bootstrap → Tailwind mapping table.

- Tailwind utility classes only, with no CSS modules or inline `style`, unless something is genuinely dynamic.
- **Every color class needs a `dark:` counterpart**, unless the pair is meant to look the same in both themes (solid fills, which already pass contrast on any background). Check each new component in both themes using the toolbar switch.

### Colors (Bootstrap 6 palette, see Storybook › Customize › Color)

- The palette is **Bootstrap 6's**: 16 colors (blue, indigo, violet, purple, pink, red, orange, amber, yellow, lime, green, teal, cyan, brown, gray, pewter) × 13 shades (`25, 50, 100 … 900, 950, 975`), plus `white` and `black`. **Tailwind's default palette is disabled**, so `sky`, `slate`, `zinc`, `emerald`, `rose` and the rest don't exist and generate no CSS.
- To change colors, edit `src/tokens/colors.ts`, run `npm run tokens:colors`, then `npm test`. Never edit `src/styles/colors.css`.
- **Palette guard test:** `src/tokens/palette-usage.test.tsx` renders every component (all variants, light and dark, at rest, on hover, on keyboard focus) and fails if any painted color (text, background, border, outline, box-shadow, SVG fill/stroke) isn't a palette color. That includes the browser's default focus ring, so every focusable element needs the focus-visible classes. A palette color at reduced opacity (`bg-foreground/5`, `color-mix(… 5%, transparent)`) counts as that palette color. **When you create a component, add it to the `cases` list in that file.**
- In CSS, use `var(--color-<name>-<shade>)`. Don't hardcode hex or rgba values (for example, use `shadow-[inset_0_0_0_1px_var(--color-gray-300)]`).
- **Variant → color** (Bootstrap's theme): primary=`blue`, secondary=`gray`, success=`green`, danger=`red`, warning=`yellow`, info=`cyan`.

**Theme-color styles live in `src/components/variantStyles.ts`** (`solidClasses`, `outlineClasses`, `subtleClasses`, `textClasses`, `static*Classes`, `buttonSizeClasses`, `focusRingClasses`). Use them for any themed component instead of writing new color classes. They follow Bootstrap 6's styles with two AA fixes: solid fills use the shade where white text reaches 4.5:1 (blue-600, indigo-600, green-700, red-600; dark text on yellow-500/cyan-500), and outline/subtle/text use `fg-emphasis` instead of `fg`.

| Use | Classes (same in light and dark unless noted) |
|---|---|
| Body text on white / on dark | `text-gray-800`…`text-gray-600` / `dark:text-gray-100`…`dark:text-gray-400` (never `gray-500` or lighter on white: 3.9:1 fails AA) |

- **Theme colors** (Storybook › Customize › Theme): Tailwind colors for primary, accent, success, danger, warning, info, inverse and secondary, each with the roles base, fg, fg-emphasis, bg, bg-subtle, bg-muted, border, focus-ring and contrast (`--color-primary` is the base, `--color-primary-<role>` the rest), plus `bg-background`/`text-foreground`. Use them as normal utilities: `bg-primary-bg-subtle text-primary-fg border-primary-border`. They switch to their dark values automatically under `.dark`, so they need **no `dark:` classes**, and `data-theme="light"|"dark"` forces a mode for one subtree. Components use them through `variantStyles.ts` (subtle/outline/text styles) and directly for page colors. Some of Bootstrap's pairs (for example, `text-primary-contrast` on `bg-primary-bg`) fail AA.
- Bootstrap's 500 shades are lighter than Tailwind's. White text on most 500 fills is only about 3.5–4:1, which **fails AA**, so don't put white text on a 500 shade. The swatches on the Customize › Color page show each shade's contrast against white and black.
- Interactive elements get a visible focus style: `focusRingClasses` (`focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-fg`); form controls use the inset version from `controlStyles.ts`.
- Use `font-sans` on text-bearing root elements.
- **Page colors** (Tailwind colors from the theme, switch with dark mode): `bg-background`/`text-foreground`, secondary text `text-fg-1`…`text-fg-4` (`text-fg-3` for captions and muted text), surfaces `bg-surface-1`…`bg-surface-4`, `border-border` (the default border color), `bg-mark`, `text-heading`, `text-link`/`hover:text-link-hover`. Prefer these over raw grays for page-level text and borders in new components.

## Layout (Bootstrap 6 values, Tailwind utilities, see Storybook › Layout)

- **Breakpoints** are Bootstrap's: `sm` 576px (not Tailwind's 640px), `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px. Use Tailwind's variants: `md:` (up), `max-md:` (down), `md:max-lg:` (only), and `@variant md { … }` in CSS.
- **Containers:** `container` is Bootstrap's `.container` (centered, `px-3`, max-widths 540/720/960/1200/1440px). Fluid is `w-full px-3`. Responsive is `w-full px-3 md:container`.
- **Grid:** use Tailwind's CSS grid utilities: `grid grid-cols-12 gap-6`, `col-span-*`, `md:col-span-*`, `col-start-*` for offsets, `grid-cols-*` for row columns, `grid-flow-col auto-cols-fr` for equal widths, and `order-*`. **Never** use Bootstrap grid class names (`row`, `col-4`, `offset-*`, `row-cols-*`). Tailwind's `col-4` means `grid-column: 4`, not a 4-column span.
- **Gutters:** the default is `gap-6` (1.5rem). Bootstrap `g-*`/`gx-*`/`gy-*` map to `gap-*`/`gap-x-*`/`gap-y-*` through the spacer table on the Gutters page (for example, `g-3` → `gap-2`).
- Docs examples use `LayoutExample` (`src/docs/components/layout/`): one HTML string that is both rendered and shown, with the Bootstrap markup next to it.

## Content (Bootstrap 6 Content, see Storybook › Content)

- **Reboot:** Tailwind's Preflight is the global reset. `src/styles/reboot.css` only adds what is safe everywhere: body font, size and colors; `mark`, `kbd`, `code`, `abbr`, `small`; mono for `code`/`pre`/`kbd`/`samp`; pointer cursor on buttons; textarea resize. **Plain `h1`–`h6`, `p`, `ul`/`ol` and `a` stay unstyled outside `prose`.** Don't add global element styles that would leak into components.
- **Typography:** the text scale is Bootstrap's: `text-xs`…`text-6xl` (with `lg`+ fluid via `clamp()`), plus `text-md` = `text-base` (1rem / 1.5). `text-7xl`+ don't exist. Fonts are `font-sans` / `font-mono` (Bootstrap's stacks). Heading look: `headingClasses` in `src/tokens/typography.ts` (for example `mb-1.5 text-3xl leading-heading font-medium` for h1).
- **Prose:** wrap long-form/CMS/Markdown HTML in `prose` (Bootstrap 6's `.prose`, our own `@utility`, *not* `@tailwindcss/typography`). Opt out with `not-prose`.
- **Images are fluid by default** (Preflight's `max-width: 100%; height: auto` = Bootstrap's `.img-fluid`). Use `Image` for `thumbnail`/`rounded`, and `Figure` for image + caption.
- **Tables:** use the `Table` component. Its props are Bootstrap's table classes (`striped`, `stripedColumns`, `hover`, `bordered`, `borderless`, `size`, `variant`, `align`, `caption`, `captionPosition`, `responsive`, `stacked`, `card`). Row and cell options are data attributes: `data-variant`, `data-active`, `data-divider` (sections), `data-cell` (stacked labels).
- **Blockquotes:** `Blockquote` (`footer`, `cite`, `align`). Inline lists: `flex flex-wrap gap-x-2`. Bootstrap's `.list-unstyled` is the Preflight default.

## Forms (Bootstrap 6 Forms, see Storybook › Forms)

- Use the form components: `FormField` (label + description + error, wires `id`/`aria-describedby`/`aria-invalid`), `FormGroup` (fieldset + legend), `Input` (incl. `plaintext`, `caret`, `startAdornment`/`endAdornment`), `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Range`, `InputGroup` (+ `InputGroupText`, `InputGroupButton`), `FloatingLabel`, `OtpInput`, `PasswordStrength` (+ `scorePassword`).
- **Form controls are the exception to "explicit props only":** they extend the native element's attributes (minus `size`, `className`, `style`) and forward `ref`, so they work with plain forms and form libraries. They still have no `className` escape hatch.
- Shared pieces live in `src/components/FormField/`: `controlStyles.ts` (control metrics, focus, validation, floating classes), `choiceStyles.ts` (checkbox/radio/switch layout), and `formContext.ts` (`useControl()` merges a control's props with FormField / InputGroup / FloatingLabel context). New controls must use `useControl()` so they get the field's id, size and validation state.
- Control metrics (Bootstrap `--btn-input-*`): medium `min-h-[2.375rem] px-3 py-1.5 text-md rounded-lg`, small `min-h-8 px-2.5 py-1 text-sm`, large `min-h-11 px-4 py-2 rounded-xl`.
- Focus on controls: `focus-visible:outline-2 -outline-offset-1 outline-primary-fg` (not Bootstrap's translucent 3px ring, which is under 3:1).
- Validation: server-side `invalid`/`valid` props (→ `aria-invalid` / `data-valid`); client-side `data-validate` on the `<form>` (styles `:user-invalid` via `in-data-validate:user-invalid:`). Valid text uses `success-fg-emphasis` (Bootstrap's `success-fg` fails AA).
- Phase 2 (not built yet): Combobox and Datepicker. Tooltip-style validation messages come with the tooltip component.

## Templates (app screens, see Storybook › Templates)

The components are general purpose. Screens made for one app are **templates** and live in that app's namespace, never in `src/components/`:

- `src/templates/<app>/<Name>/` with `<Name>.tsx`, `<Name>.stories.tsx` and `<Name>.test.tsx` (the same trio and test rules as components; the hook checks them too). Story titles are `Templates/<App>/<Name>`, usually with `parameters: { layout: 'fullscreen' }`.
- App-wide pieces sit next to them: `src/templates/<app>/apiTypes.ts` (exported), `shared/` (internal helpers and page shells, not exported), `shared/fixtures.ts` (sample API data for stories and tests only; excluded from the `.d.ts` build).
- **Presentational only:** no `fetch`, no routing, no global state. Data comes in through props and actions go out through callbacks (`onSubmit`, `onSignOutDevice`…), plus `submitting`/`loading`/`error` props for the request states.
- **Props mirror the API's JSON** (snake_case field names, ISO date strings), so responses can be passed in unchanged, and `onSubmit` receives exactly the request body.
- **Errors:** take the API's problem+json as `error?: ApiProblem`. Map each known `code` to a friendly message, put 422 `errors[]` and field-specific codes (`WRONG_PASSWORD`, `USERNAME_TAKEN`) on their field, and fall back to the API's `detail`. Mirror the API's validation rules client-side (lengths, patterns) so most mistakes never reach it.
- Compose existing components only. If a template needs a new general-purpose piece, build it as a component first.
- Export each template and its prop types from `src/index.ts` under the app's "Templates" group, and add its main states to the palette guard's `cases`.
- **homelab** (`src/templates/homelab/`, for the homelab-api): `SignInPage` (`POST /sessions`), `ProfilePage` (`GET`/`PATCH /users/me`, `PUT`/`DELETE /users/me/avatar`, `POST /users/me:change-password`; its change-password form is internal), `ChangePasswordRequiredPage` (shown while `must_change_password` is set), `DevicesPage` (`GET`/`DELETE /sessions`), `AddMemberPage` (`POST /users`), `MembersPage` (`GET /users`), `MemberDetailPage` (`GET`/`PATCH /users/{id}`, avatar, `:deactivate`/`:reactivate`, `:reset-password`, the member's sessions), `AuditLogPage` (`GET /audit-events`), `ShoppingListsPage` (`GET`/`POST /shopping-lists`), `ShoppingListPage` (`/shopping-lists/{id}` and its items, `:clear-checked`; quick add, item editing, list settings and a shopping mode with large rows), and `AppShell` (the signed-in frame around them: `Sidebar` navigation from the `GET /users/me` permissions, account, theme switch, sign-out via `DELETE /sessions/current`).
  - Admin-only parts show only when the caller's `permissions` (from `GET /users/me`) include the API's permission (`users.write`, `sessions.manage`, `audit.read`); the API still enforces them.
  - Pieces shared by several templates live in `shared/` (`ProfileForm`, `AvatarField`, `ResetPasswordForm`, `SessionsTable`, `ConfirmAction`); their `*Actions` prop types are exported. Stored files (avatars) are shown through an `avatarUrl(fileId)` prop: the app decides the URL (e.g. its own route that proxies `GET /files/{id}/content`).
  - A member's `calendar_color` is their own hex and is painted with an inline `style`; palette-guard cases use a palette colour for it (`paletteMember`). Links between templates take an `href`/`*Href` prop and `linkAs` (the app's router link, e.g. Next.js `Link`; default `a`). When the API changes a schema or an error code, update `apiTypes.ts` and the template's messages and tests.

## Accessibility (required, not optional)

- Use semantic elements: `<button type="button">` for actions, `<a href>` for navigation, `<nav aria-label>`, `<ol>`/`<ul>` for lists. Never put click handlers on a `<div>`.
- Icon-only controls need an `aria-label`. Decorative SVGs get `aria-hidden="true"`.
- Use proper roles and states: `role="alert"`, `role="menu"`/`menuitem` with `role="none"` on `<li>`, `role="switch"` + `aria-checked`, `aria-expanded`/`aria-haspopup` on disclosure triggers, and `aria-current="page"` where it applies.
- Popups and overlays close on Escape and on outside click.
- Text colors must pass WCAG AA contrast in both themes. The a11y addon runs on every story with `test: 'error'`: violations **fail the tests** (locally and in CI).

## Stories

Template (CSF 3, typed with `satisfies`):

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { label: 'New' },          // shared args go on meta
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary' } };
```

- Import from `@storybook/react-vite` and `storybook/test` (Storybook 10 paths, not `@storybook/react` or `@storybook/test`).
- Title is always `Components/<Name>`, and `tags: ['autodocs']` is always present.
- Use one story per variant, one per size, and one per meaningful state (dismissible, with links, disabled, long or overflowing content, empty list).
- Callback props use `fn()` so calls appear in the Actions panel.
- Stories are driven by `args`. Avoid custom `render` functions unless the story needs composition or wrapper layout.
- Stories are for showing the component. Behavior is tested in `<Name>.test.tsx` (see Testing), so `play` functions are optional.

## Testing (required for every component)

### The rules

1. **Every component folder has a test file.** `src/components/<Name>/` always contains `<Name>.tsx`, `<Name>.stories.tsx`, **and `<Name>.test.tsx`**.
2. **Creating a component means creating its test file in the same change.** A component without tests is not finished.
3. **Changing a component means updating its tests in the same change.** A new prop, variant, behavior, or ARIA change gets a test. A bug fix gets a test that fails without the fix.
4. **Tests must pass** (`npm test -- src/components/<Name>`) before the work is reported as done.

These rules are enforced by a Claude Code hook (`.claude/hooks/check-component-tests.sh`, registered in `.claude/settings.json`). Claude can't finish a turn while any component is missing its test file. If a component's `<Name>.tsx` changed but its test file didn't, or the changed component's tests fail, Claude is sent back once to fix it. When a change genuinely needs no new test (for example, a pure color tweak), say so explicitly instead.

### How the tests run

Two Vitest projects run in a real headless Chromium (Playwright):

- **`unit`:** the `<Name>.test.tsx` files, written with [`vitest-browser-react`](https://vitest.dev/api/browser/react.html). This is where behavior is tested.
- **`storybook`:** every story is also run automatically as a render test plus an accessibility check (axe, via `addon-a11y`). New components must have no a11y violations.

### Minimum tests per component

Cover every row that applies:

| What the component has | What to test |
|---|---|
| Any component | Renders with the correct accessible role and name (`getByRole('alert')`, `getByRole('button', { name: 'Save' })`) |
| Variants / sizes | Each value renders (use `test.each` over the union) |
| Callback props (`onClick`, `onClose`, item handlers) | The handler is called exactly once on activation: `expect(onClick).toHaveBeenCalledTimes(1)` |
| Conditional UI (for example, the close button only when `onClose` is set) | Both branches: present when the prop is set, `not.toBeInTheDocument()` when it isn't |
| Open/close or toggle state | ARIA state changes (`aria-expanded`, `aria-checked`), content appears and disappears |
| Keyboard | Tab reaches the control, Enter/Space activates it, Escape closes popups |
| Outside click (popups) | Clicking outside closes it, and clicking inside doesn't |
| Links (`href`) | Rendered as `<a>` with the correct `href` |
| Context / providers | Rendered inside the provider (for example, `ThemeProvider`), and the side effects are checked |
| A bug fix | A test that reproduces the bug |

### How to write them

```tsx
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Alert } from './Alert';

describe('Alert', () => {
  test('renders the message inside an alert region', async () => {
    const screen = await render(<Alert message="Changes saved" />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Changes saved');
  });

  test('has no dismiss button when onClose is not provided', async () => {
    const screen = await render(<Alert message="Changes saved" />);
    await expect.element(screen.getByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();
  });

  test('shows a dismiss button that calls onClose once', async () => {
    const onClose = vi.fn();
    const screen = await render(<Alert message="Changes saved" onClose={onClose} />);
    await screen.getByRole('button', { name: 'Dismiss' }).click();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
```

Rules:
- One `describe('<Name>')` per file, with each `test` named for the behavior it checks ("closes on Escape", not "test 3").
- Text assertions (Vitest 5): `toHaveTextContent('…')` matches the **whole** text; use `toMatchTextContent('…' | /regex/)` for partial text or a regular expression.
- Always `await render(...)`. Use `await expect.element(locator)` for DOM assertions, because it retries until the UI settles. Use plain `expect` for mocks and values.
- Use `userEvent` from `vitest/browser` for the keyboard (`userEvent.tab()`, `userEvent.keyboard('{Escape}')`). Use `locator.click()` for clicks.
- Query like a user would: `getByRole` with `{ name }` first, then `getByLabelText` or `getByText`. Never query by CSS class, and don't add `data-testid` unless there is no accessible alternative.
- Test behavior, not styling. Don't assert Tailwind class names.
- Keep tests independent. Reset any global state they touch (`localStorage`, the `dark` class on `<html>`) in `beforeEach`. `render` cleans up the previous test's DOM automatically.
- Use `vi.fn()` for callbacks in tests (stories keep using `fn()` from `storybook/test`).
- To confirm a new test really protects the behavior, briefly break the behavior, watch the test fail, then restore it.

## Storybook MCP

`@storybook/addon-mcp` is installed. When Storybook is running and the MCP server is connected (`claude mcp add storybook-mcp --transport http http://localhost:6006/mcp --scope project`), use its story-writing instructions before writing stories, and use its preview tool to give the user links to new or changed stories.

## Releasing

Don't bump versions or publish unless asked. Releases are `npm version <patch|minor|major>` followed by `git push --follow-tags`, which triggers `.github/workflows/publish.yml`. Adding a public component counts as a minor change.
