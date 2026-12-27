import type { ReactElement } from 'react';
import { render } from 'vitest-browser-react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Alert } from '../components/Alert/Alert';
import { Badge } from '../components/Badge/Badge';
import { Breadcrumb } from '../components/Breadcrumb/Breadcrumb';
import { Button } from '../components/Button/Button';
import { ButtonClose } from '../components/ButtonClose/ButtonClose';
import { Menu } from '../components/Menu/Menu';
import { ButtonGroup } from '../components/ButtonGroup/ButtonGroup';
import { ToggleButton } from '../components/ButtonGroup/ToggleButton';
import { themeVariants } from '../components/variantStyles';
import { ThemeToggle } from '../components/ThemeToggle/ThemeToggle';
import { Table } from '../components/Table/Table';
import { Image } from '../components/Image/Image';
import { Figure } from '../components/Figure/Figure';
import { Blockquote } from '../components/Blockquote/Blockquote';
import { placeholderImage } from '../docs/utils/placeholder';
import { FormField, FormGroup } from '../components/FormField/FormField';
import { Input } from '../components/Input/Input';
import { Textarea } from '../components/Textarea/Textarea';
import { Select } from '../components/Select/Select';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Radio } from '../components/Radio/Radio';
import { Switch } from '../components/Switch/Switch';
import { Range } from '../components/Range/Range';
import { InputGroup } from '../components/InputGroup/InputGroup';
import { InputGroupText } from '../components/InputGroup/InputGroupText';
import { InputGroupButton } from '../components/InputGroup/InputGroupButton';
import { FloatingLabel } from '../components/FloatingLabel/FloatingLabel';
import { OtpInput } from '../components/OtpInput/OtpInput';
import { PasswordStrength } from '../components/PasswordStrength/PasswordStrength';
import { ThemeProvider } from '../theme/ThemeProvider';
import { SignInPage } from '../templates/homelab/SignInPage/SignInPage';
import { ProfilePage } from '../templates/homelab/ProfilePage/ProfilePage';
import { DevicesPage } from '../templates/homelab/DevicesPage/DevicesPage';
import { AddMemberPage } from '../templates/homelab/AddMemberPage/AddMemberPage';
import { MemberDetailPage } from '../templates/homelab/MemberDetailPage/MemberDetailPage';
import { MembersPage } from '../templates/homelab/MembersPage/MembersPage';
import { ShoppingListPage } from '../templates/homelab/ShoppingListPage/ShoppingListPage';
import { ShoppingListsPage } from '../templates/homelab/ShoppingListsPage/ShoppingListsPage';
import { AppShell } from '../templates/homelab/AppShell/AppShell';
import { AuditLogPage } from '../templates/homelab/AuditLogPage/AuditLogPage';
import { ChangePasswordRequiredPage } from '../templates/homelab/ChangePasswordRequiredPage/ChangePasswordRequiredPage';
import { Avatar } from '../components/Avatar/Avatar';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { adminPermissions, problem, sampleAuditEvents, sampleAvatarUrl, sampleMe, sampleMembers, sampleSessions, sampleShoppingItems, sampleShoppingLists, sampleUser } from '../templates/homelab/shared/fixtures';

// A member's calendar colour is their own hex, painted inline; in the guard it must be a palette colour.
const paletteMember = { ...sampleUser, calendar_color: 'var(--color-pink-700)' };
import { colorNames, colorStops, colorVar } from './colors';

// Guard: every color a component actually paints (text, background, borders, outline, box-shadow,
// SVG fill/stroke) must be one of the palette colors in src/tokens/colors.ts, in light and dark
// mode, at rest, on hover and on keyboard focus. When adding a component, add it to `cases` below.

const variants = ['primary', 'secondary', 'success', 'danger', 'warning', 'info'] as const;

const cases: [string, () => ReactElement][] = [
  // Templates (src/templates/<app>/): their main states.
  ['Homelab SignInPage (401, 429)', () => (
    <div>
      <SignInPage onSubmit={() => {}} error={problem(401, 'INVALID_CREDENTIALS')} />
      <SignInPage onSubmit={() => {}} error={problem(429, 'TOO_MANY_REQUESTS')} />
    </div>
  )],
  ['Homelab ProfilePage (change-password error, success)', () => (
    <div>
      <ProfilePage user={sampleUser} changePassword={{ onSubmit: () => {}, error: problem(400, 'WRONG_PASSWORD') }} />
      <ProfilePage user={{ ...sampleUser, role: 'ADMIN' }} changePassword={{ onSubmit: () => {}, success: true }} />
    </div>
  )],
  ['Homelab DevicesPage (more pages, error)', () => (
    <DevicesPage sessions={sampleSessions} onSignOutDevice={() => {}} onSignOutHere={() => {}} hasMore onLoadMore={() => {}} error={problem(404, 'NOT_FOUND')} />
  )],
  ['Homelab AddMemberPage (409, 403, created)', () => (
    <div>
      <AddMemberPage onSubmit={() => {}} error={problem(409, 'USERNAME_TAKEN')} />
      <AddMemberPage onSubmit={() => {}} error={problem(403, 'FORBIDDEN')} />
      <AddMemberPage onSubmit={() => {}} created={sampleUser} onAddAnother={() => {}} />
    </div>
  )],
  ['Homelab MemberDetailPage (every role, inactive, 404)', () => (
    <div>
      {(['ADMIN', 'ADULT', 'CHILD', 'GUEST'] as const).map((role) => (
        <MemberDetailPage key={role} member={{ ...paletteMember, role, is_active: role !== 'GUEST' }} />
      ))}
      <MemberDetailPage error={problem(404, 'NOT_FOUND')} />
    </div>
  )],
  ['Homelab MemberDetailPage (admin tools, errors, devices)', () => (
    <MemberDetailPage
      member={{ ...paletteMember, must_change_password: true, avatar_file_id: 'f1' }}
      avatarUrl={sampleAvatarUrl}
      permissions={adminPermissions}
      edit={{ onSubmit: () => {}, error: problem(409, 'LAST_ADMIN'), saved: false }}
      avatar={{ onUpload: () => {}, onRemove: () => {}, error: problem(415, 'INVALID_IMAGE') }}
      status={{ onDeactivate: () => {}, onReactivate: () => {}, error: problem(409, 'LAST_ADMIN') }}
      resetPassword={{ onSubmit: () => {}, error: problem(409, 'CANNOT_CHANGE_SELF') }}
      sessions={{ sessions: sampleSessions.map((s) => ({ ...s, current: false })), onSignOut: () => {}, onSignOutEverywhere: () => {}, hasMore: true, onLoadMore: () => {}, error: problem(404, 'NOT_FOUND') }}
    />
  )],
  ['Homelab MemberDetailPage (saved, reset done, deactivated)', () => (
    <MemberDetailPage
      member={{ ...paletteMember, is_active: false }}
      permissions={adminPermissions}
      edit={{ onSubmit: () => {}, saved: true }}
      status={{ onDeactivate: () => {}, onReactivate: () => {} }}
      resetPassword={{ onSubmit: () => {}, success: true }}
    />
  )],
  ['Homelab ProfilePage (editable, picture, saved)', () => (
    <ProfilePage
      user={{ ...paletteMember, avatar_file_id: 'f1' }}
      avatarUrl={sampleAvatarUrl}
      changePassword={{ onSubmit: () => {} }}
      profile={{ onSubmit: () => {}, saved: true }}
      avatar={{ onUpload: () => {}, onRemove: () => {}, error: problem(503, 'SERVICE_UNAVAILABLE') }}
    />
  )],
  ['Homelab ChangePasswordRequiredPage (error, success)', () => (
    <div>
      <ChangePasswordRequiredPage displayName="Leo" changePassword={{ onSubmit: () => {}, error: problem(400, 'WRONG_PASSWORD') }} onSignOut={() => {}} />
      <ChangePasswordRequiredPage changePassword={{ onSubmit: () => {}, success: true }} continueHref="#" onSignOut={() => {}} />
    </div>
  )],
  ['Homelab AuditLogPage (every event type, filters, error)', () => (
    <AuditLogPage events={sampleAuditEvents} members={sampleMembers} filters={{ type: 'LOGIN_FAILED' }} onFiltersChange={() => {}} hasMore onLoadMore={() => {}} error={problem(400, 'INVALID_CURSOR')} />
  )],
  ['Avatar (initials, picture, sizes)', () => (
    <div>
      <Avatar name="Sofía Pérez" size="small" />
      <Avatar name="Leo" size="xlarge" />
      <Avatar name="Ana" src={sampleAvatarUrl('x')} />
    </div>
  )],
  ['Homelab MembersPage (can add, more pages, error)', () => (
    <MembersPage members={sampleMembers} memberHref={(id) => `#${id}`} canAddMember hasMore onLoadMore={() => {}} error={problem(400, 'INVALID_CURSOR')} />
  )],
  ['Homelab ShoppingListsPage (lists, more pages, notice, error)', () => (
    <ShoppingListsPage user={sampleMe} lists={sampleShoppingLists} members={sampleMembers} listHref={(id) => `#${id}`} create={{ onSubmit: () => {} }} hasMore onLoadMore={() => {}} notice="Deleted" error={problem(503, 'SERVICE_UNAVAILABLE')} />
  )],
  ['Homelab ShoppingListPage (editing, errors, settings)', () => (
    <ShoppingListPage
      user={sampleMe}
      list={sampleShoppingLists[0]}
      items={sampleShoppingItems}
      members={sampleMembers}
      backHref="#"
      onToggleItem={() => {}}
      error={problem(404, 'NOT_FOUND')}
      onDismissError={() => {}}
      add={{ onSubmit: () => {}, error: problem(503, 'SERVICE_UNAVAILABLE'), failed: { name: 'Queso', quantity: '1' } }}
      editing={{ itemId: 'i1', onEdit: () => {}, onCancel: () => {}, onSubmit: () => {}, onDelete: () => {}, error: problem(404, 'NOT_FOUND') }}
      onClearChecked={() => {}}
      settings={{ onSubmit: () => {}, onDelete: () => {}, saved: true }}
    />
  )],
  ['Homelab ShoppingListPage (shopping mode, read-only, 404)', () => (
    <div>
      <ShoppingListPage user={sampleMe} list={sampleShoppingLists[0]} items={sampleShoppingItems} onToggleItem={() => {}} defaultShoppingMode />
      <ShoppingListPage user={{ ...sampleMe, permissions: ['shopping.read'] }} list={sampleShoppingLists[0]} items={sampleShoppingItems} />
      <ShoppingListPage user={sampleMe} loadError={problem(404, 'NOT_FOUND')} />
    </div>
  )],
  ['Homelab AppShell (admin, current page)', () => (
    <ThemeProvider>
      <AppShell user={sampleMe} avatarUrl={sampleAvatarUrl} current="audit" onSignOut={() => {}}>
        <MembersPage members={sampleMembers} memberHref={(id) => `#${id}`} />
      </AppShell>
    </ThemeProvider>
  )],
  ...themeVariants.map((variant): [string, () => ReactElement] => [
    `Button ${variant} (solid, outline, subtle, text, link, pressed, styled)`,
    () => (
      <div>
        <Button label="Solid" variant={variant} styled />
        <Button label="Outline" variant={variant} appearance="outline" />
        <Button label="Subtle" variant={variant} appearance="subtle" />
        <Button label="Text" variant={variant} appearance="text" />
        <Button label="Link" variant={variant} appearance="link" />
        <Button label="Pressed" variant={variant} appearance="outline" pressed />
      </div>
    )
  ]),
  ...themeVariants.map((variant): [string, () => ReactElement] => [
    `Badge ${variant} (solid, subtle, outline) + Alert`,
    () => (
      <div>
        <Badge label="Solid" variant={variant} />
        <Badge label="Subtle" variant={variant} appearance="subtle" />
        <Badge label="Outline" variant={variant} appearance="outline" pill />
        <Alert message="Saved" heading="Heading" variant={variant} onClose={() => {}} />
      </div>
    )
  ]),
  [
    'ButtonGroup + ToggleButton',
    () => (
      <ButtonGroup aria-label="Group" divider>
        <Button label="A" />
        <ToggleButton label="On" defaultChecked />
        <ToggleButton label="Off" variant="danger" appearance="subtle" />
      </ButtonGroup>
    )
  ],
  ...variants.map((variant): [string, () => ReactElement] => [
    `Alert ${variant}`,
    () => <Alert message="Saved" variant={variant} onClose={() => {}} />
  ]),
  ...variants.map((variant): [string, () => ReactElement] => [`Badge ${variant}`, () => <Badge label="New" variant={variant} />]),
  [
    'Breadcrumb',
    () => <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/p' }, { label: 'Shoes' }]} />
  ],
  ['ButtonClose', () => <ButtonClose />],
  [
    'Menu (open: header, items, link, active, selected, variant, divider, submenu trigger)',
    () => (
      <Menu
        label="Options"
        items={[
          { type: 'header', label: 'Actions' },
          { label: 'Edit', description: 'Change it' },
          { label: 'Settings', href: '/settings', active: true },
          { label: 'Newest', selected: true },
          { label: 'Delete', variant: 'danger' },
          { label: 'Off', disabled: true },
          { type: 'divider' },
          { type: 'text', content: 'Signed in' },
          { label: 'More', items: [{ label: 'Nested' }] }
        ]}
      />
    )
  ],
  ['ThemeToggle', () => <ThemeProvider><ThemeToggle /></ThemeProvider>],
  ['Sidebar (current item, brand, footer)', () => (
    <Sidebar
      brand={{ label: 'Acme', href: '#', icon: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor"><path d="M12 3l9 16H3z" /></svg> }}
      items={[
        { label: 'Home', href: '#home', icon: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor"><path d="M3 11l9-8 9 8" /></svg>, current: true },
        { label: 'Settings', href: '#settings', icon: <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor"><path d="M4 12h16" /></svg> }
      ]}
      footer={<span>Footer</span>}
    >
      <p>Content</p>
    </Sidebar>
  )],
  ...(['default', ...variants] as const).map((variant): [string, () => ReactElement] => [
    `Table ${variant} (striped, hover, active, row/cell variants, divider, caption, card)`,
    () => (
      <Table
        variant={variant === 'default' ? undefined : variant}
        striped
        hover
        bordered
        card
        caption="Caption"
      >
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody data-divider="">
          <tr data-active="">
            <td>Notebook</td>
            <td>$4.50</td>
          </tr>
          <tr data-variant="danger">
            <td>Lamp</td>
            <td data-variant="success">$32.00</td>
          </tr>
          <tr>
            <td>Mug</td>
            <td>$9.90</td>
          </tr>
        </tbody>
      </Table>
    )
  ]),
  ['Image thumbnail', () => <Image src={placeholderImage(200, 120)} alt="Thumbnail" thumbnail />],
  ['Figure', () => <Figure src={placeholderImage(200, 120)} alt="Figure" caption="A caption" rounded />],
  ['Blockquote', () => <Blockquote footer="Someone famous" cite="Source Title">A quote.</Blockquote>],
  [
    'FormField (description, invalid, valid) + Input/Textarea/Select',
    () => (
      <div>
        <FormField label="Email" description="Help" error="Error" invalid>
          <Input type="email" defaultValue="x" />
        </FormField>
        <FormField label="Name" validFeedback="Good" valid>
          <Input defaultValue="Ana" />
        </FormField>
        <Textarea aria-label="Bio" placeholder="Bio" />
        <Select aria-label="Pick">
          <option>One</option>
        </Select>
        <Input aria-label="Disabled" disabled placeholder="Disabled" />
        <Input aria-label="Search" type="search" startAdornment="⌕" endAdornment="kg" />
        <Input aria-label="File" type="file" />
      </div>
    )
  ],
  ...variants.map((variant): [string, () => ReactElement] => [
    `Checkbox/Radio/Switch/Range ${variant}`,
    () => (
      <FormGroup legend="Group" description="Pick some" error="Required" invalid>
        <Checkbox label="Checked" variant={variant} defaultChecked />
        <Checkbox label="Mixed" variant={variant} indeterminate />
        <Checkbox label="Off" variant={variant} description="Desc" card />
        <Radio name={`r-${variant}`} label="On" variant={variant} defaultChecked />
        <Radio name={`r-${variant}`} label="Off" variant={variant} />
        <Switch label="On" variant={variant} defaultChecked />
        <Switch label="Off" variant={variant} disabled />
        <Range aria-label="Range" variant={variant} showValue ticks={[0, { value: 50, label: 'Mid' }, 100]} />
      </FormGroup>
    )
  ]),
  [
    'InputGroup + FloatingLabel + OtpInput + PasswordStrength',
    () => (
      <div>
        <InputGroup size="small">
          <InputGroupText>@</InputGroupText>
          <Input aria-label="User" />
          <InputGroupButton label="Go" variant="primary" />
          <InputGroupButton label="More" />
        </InputGroup>
        <FloatingLabel label="Email">
          <Input type="email" />
        </FloatingLabel>
        <OtpInput aria-label="Code" defaultValue="12" groups={[3, 3]} connected />
        <OtpInput aria-label="Bad" defaultValue="12" invalid />
        <PasswordStrength value="abcdefgH1" showText />
        <PasswordStrength value="abcdefgH1!xyz#" display="bar" showText />
        <PasswordStrength value="abc" showText />
      </div>
    )
  ]
];

// --- color helpers --------------------------------------------------------------------------

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;

/** Paints a CSS color on a 1×1 canvas and returns its 8-bit RGBA. */
const paint = (cssColor: string) => {
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = 'rgb(0 0 0 / 0)';
  canvas.fillStyle = cssColor;
  canvas.fillRect(0, 0, 1, 1);
  return canvas.getImageData(0, 0, 1, 1).data;
};

/**
 * "r,g,b" of a color with its opacity removed, or null if it is fully transparent. A palette color
 * at any opacity (Tailwind's `bg-foreground/5`, Bootstrap's `color-mix(… 5%, transparent)` table
 * stripes) counts as that palette color.
 */
const rgbKey = (cssColor: string): string | null => {
  if (paint(cssColor)[3] === 0) return null;
  const [r, g, b] = paint(resolve(`rgb(from ${cssColor} r g b / 1)`));
  return `${r},${g},${b}`;
};

const resolve = (cssColor: string) => {
  const probe = document.createElement('span');
  probe.style.color = cssColor;
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

const palette = new Set<string>();

beforeAll(() => {
  for (const name of colorNames) {
    for (const stop of colorStops) palette.add(rgbKey(resolve(`var(${colorVar(name, stop)})`))!);
  }
  palette.add(rgbKey(resolve('var(--color-white)'))!);
  palette.add(rgbKey(resolve('var(--color-black)'))!);

  // Transitions would expose in-between colors while hovering.
  const style = document.createElement('style');
  style.textContent = '*, *::before, *::after { transition: none !important; }';
  document.head.appendChild(style);
});

afterEach(() => {
  document.documentElement.classList.remove('dark');
  localStorage.removeItem('psb:theme');
});

const COLOR_FN = /(?:rgba?|oklch|oklab|lab|lch|hsla?|hwb|color)\([^()]*\)/g;

const describeEl = (el: Element) =>
  `<${el.tagName.toLowerCase()}${el.getAttribute('role') ? ` role=${el.getAttribute('role')}` : ''}> "${(el.textContent ?? '').trim().slice(0, 20)}"`;

/** Every color an element visibly paints, as [property, computed value]. */
const paintedColors = (el: Element): [string, string][] => {
  const cs = getComputedStyle(el);
  const out: [string, string][] = [];
  if ((el.textContent ?? '').trim()) out.push(['color', cs.color]);
  out.push(['background-color', cs.backgroundColor]);
  for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
    if (parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 && cs.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none') {
      out.push([`border-${side.toLowerCase()}-color`, cs.getPropertyValue(`border-${side.toLowerCase()}-color`)]);
    }
  }
  if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) out.push(['outline-color', cs.outlineColor]);
  if (cs.boxShadow !== 'none') for (const c of cs.boxShadow.match(COLOR_FN) ?? []) out.push(['box-shadow', c]);
  if (el instanceof SVGElement) {
    if (cs.fill !== 'none') out.push(['fill', cs.fill]);
    if (cs.stroke !== 'none') out.push(['stroke', cs.stroke]);
  }
  return out;
};

const offPalette = (root: Element, state: string): string[] =>
  [root, ...root.querySelectorAll('*')].flatMap((el) =>
    paintedColors(el)
      .filter(([, value]) => {
        const key = rgbKey(value);
        return key !== null && !palette.has(key);
      })
      .map(([prop, value]) => `${state}: ${describeEl(el)} ${prop} = ${value}`)
  );

// --- the check ------------------------------------------------------------------------------

describe('components only use palette colors', () => {
  test.each(cases)('%s', async (_name, ui) => {
    const problems: string[] = [];

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      const screen = await render(ui());
      const root = screen.container;

      // Open disclosure widgets so their popups are checked too.
      const trigger = root.querySelector<HTMLElement>('[aria-haspopup]');
      if (trigger) await userEvent.click(trigger);

      // Popups like Menu render in a portal at the end of <body>, outside the test container.
      const popups = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')].filter((el) => !root.contains(el));
      problems.push(...offPalette(root, `${theme}/rest`));
      for (const popup of popups()) problems.push(...offPalette(popup, `${theme}/rest(popup)`));

      for (const el of [root, ...popups()].flatMap((scope) => [...scope.querySelectorAll<HTMLElement>(':is(button, a, [role="menuitem"], [role="switch"]):not(:disabled, [aria-disabled="true"])')])) {
        await userEvent.hover(el);
        problems.push(...offPalette(el, `${theme}/hover`));
      }
      await userEvent.unhover(root);

      // Keyboard focus (focus-visible styles)
      (document.activeElement as HTMLElement | null)?.blur();
      for (let i = 0; i < root.querySelectorAll('button, a').length; i++) {
        await userEvent.tab();
        if (root.contains(document.activeElement)) problems.push(...offPalette(document.activeElement!, `${theme}/focus`));
      }

      await screen.unmount();
    }

    expect([...new Set(problems)]).toEqual([]);
  });

  test('the check itself catches an off-palette color', async () => {
    const screen = await render(<span style={{ color: 'rgb(1, 2, 3)' }}>x</span>);
    expect(offPalette(screen.container, 'probe')).toHaveLength(1);
  });

  test('the check catches an off-palette color even when it is translucent', async () => {
    const screen = await render(<span style={{ color: 'rgb(1 2 3 / 0.3)' }}>x</span>);
    expect(offPalette(screen.container, 'probe')).toHaveLength(1);
  });

  test('a palette color at any opacity is allowed (bg-foreground/5, table stripes)', async () => {
    const screen = await render(
      <span style={{ color: 'color-mix(in srgb, var(--color-gray-900) 5%, transparent)', backgroundColor: 'var(--color-blue-600)' }}>
        x
      </span>
    );
    expect(offPalette(screen.container, 'probe')).toEqual([]);
  });
});
