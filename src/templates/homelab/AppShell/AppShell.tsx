import type { ElementType, ReactNode } from 'react';
import { Avatar } from '../../../components/Avatar/Avatar';
import { Button } from '../../../components/Button/Button';
import { Sidebar, type SidebarItem } from '../../../components/Sidebar/Sidebar';
import { ThemeToggle } from '../../../components/ThemeToggle/ThemeToggle';
import type { Me, User } from '../apiTypes';
import { AddMemberIcon, AuditIcon, DevicesIcon, HomeIcon, MembersIcon, ProfileIcon, ShoppingIcon, SignOutIcon } from '../shared/icons';
import { can } from '../shared/problems';

/** A page of the homelab app, to highlight in the navigation. */
export type AppShellPage = 'shopping' | 'profile' | 'devices' | 'members' | 'add-member' | 'audit';

/** Where each page lives in the app's router. */
export interface AppShellHrefs {
  /** Home (the brand link). Default `/` */
  home: string;
  /** `ShoppingListsPage`. Default `/shopping` */
  shopping: string;
  /** `ProfilePage`. Default `/profile` */
  profile: string;
  /** `DevicesPage`. Default `/devices` */
  devices: string;
  /** `MembersPage`. Default `/members` */
  members: string;
  /** `AddMemberPage`. Default `/members/new` */
  addMember: string;
  /** `AuditLogPage`. Default `/audit` */
  audit: string;
}

export interface AppShellProps {
  /**
   * The signed-in user, from `GET /users/me`. Its `permissions` decide which pages are in
   * the navigation (`shopping.read` → Shopping, `users.write` → Add member, `audit.read` →
   * Security log); without them, only an `ADMIN` role gets Add member.
   */
  user: Me | User;
  /** URL of a stored file, for the user's picture, e.g. `(id) => '/files/' + id` */
  avatarUrl?: (fileId: string) => string;
  /** The page being shown */
  current?: AppShellPage;
  /** Sign out this device: `DELETE /sessions/current` */
  onSignOut: () => void;
  /** Signing out is in flight: the button is disabled */
  signingOut?: boolean;
  /** Override the default paths */
  hrefs?: Partial<AppShellHrefs>;
  /** Element or component that renders links, e.g. Next.js `Link` (default `a`) */
  linkAs?: ElementType;
  /** The page: one of the homelab page templates */
  children: ReactNode;
}

const defaultHrefs: AppShellHrefs = { home: '/', shopping: '/shopping', profile: '/profile', devices: '/devices', members: '/members', addMember: '/members/new', audit: '/audit' };

/** The signed-in app's frame: X-style navigation, the user's account, theme switch and sign-out. */
export const AppShell = ({ user, avatarUrl, current, onSignOut, signingOut = false, hrefs, linkAs, children }: AppShellProps) => {
  const to = { ...defaultHrefs, ...hrefs };
  const permissions = 'permissions' in user ? user.permissions : undefined;
  const items: SidebarItem[] = [
    { label: 'Profile', href: to.profile, icon: <ProfileIcon />, current: current === 'profile' },
    { label: 'Devices', href: to.devices, icon: <DevicesIcon />, current: current === 'devices' },
    { label: 'Members', href: to.members, icon: <MembersIcon />, current: current === 'members' }
  ];
  if (can(permissions, 'shopping.read')) items.unshift({ label: 'Shopping', href: to.shopping, icon: <ShoppingIcon />, current: current === 'shopping' });
  const canAdd = permissions ? can(permissions, 'users.write') : user.role === 'ADMIN';
  if (canAdd) items.push({ label: 'Add member', href: to.addMember, icon: <AddMemberIcon />, current: current === 'add-member' });
  if (can(permissions, 'audit.read')) items.push({ label: 'Security log', href: to.audit, icon: <AuditIcon />, current: current === 'audit' });

  const footer = (
    <div className="flex items-center gap-2 md:flex-col lg:items-stretch">
      <div className="flex items-center gap-3 lg:p-2">
        <Avatar name={user.display_name} src={user.avatar_file_id && avatarUrl ? avatarUrl(user.avatar_file_id) : undefined} decorative />
        <span className="sr-only grid min-w-0 lg:not-sr-only">
          <span className="truncate font-medium">{user.display_name}</span>
          <span className="truncate font-mono text-sm text-fg-3">@{user.username}</span>
        </span>
      </div>
      <div className="flex items-center gap-2 md:flex-col lg:flex-row lg:justify-between lg:px-2">
        <ThemeToggle />
        <Button label={signingOut ? 'Signing out…' : 'Sign out'} icon={<SignOutIcon />} iconOnly appearance="text" variant="secondary" disabled={signingOut} onClick={onSignOut} />
      </div>
    </div>
  );

  return (
    <Sidebar label="Main" brand={{ label: 'Homelab', href: to.home, icon: <HomeIcon /> }} items={items} footer={footer} linkAs={linkAs}>
      {children}
    </Sidebar>
  );
};
