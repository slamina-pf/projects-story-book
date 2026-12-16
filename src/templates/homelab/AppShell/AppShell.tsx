import type { ElementType, ReactNode } from 'react';
import { Button } from '../../../components/Button/Button';
import { Sidebar, type SidebarItem } from '../../../components/Sidebar/Sidebar';
import { ThemeToggle } from '../../../components/ThemeToggle/ThemeToggle';
import type { User } from '../apiTypes';
import { AddMemberIcon, DevicesIcon, HomeIcon, MembersIcon, ProfileIcon, SignOutIcon } from '../shared/icons';

/** A page of the homelab app, to highlight in the navigation. */
export type AppShellPage = 'profile' | 'devices' | 'members' | 'add-member';

/** Where each page lives in the app's router. */
export interface AppShellHrefs {
  /** Home (the brand link). Default `/` */
  home: string;
  /** `ProfilePage`. Default `/profile` */
  profile: string;
  /** `DevicesPage`. Default `/devices` */
  devices: string;
  /** `MembersPage`. Default `/members` */
  members: string;
  /** `AddMemberPage`. Default `/members/new` */
  addMember: string;
}

export interface AppShellProps {
  /** The signed-in user, from `GET /users/me` */
  user: User;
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

const defaultHrefs: AppShellHrefs = { home: '/', profile: '/profile', devices: '/devices', members: '/members', addMember: '/members/new' };

/** The signed-in app's frame: X-style navigation, the user's account, theme switch and sign-out. */
export const AppShell = ({ user, current, onSignOut, signingOut = false, hrefs, linkAs, children }: AppShellProps) => {
  const to = { ...defaultHrefs, ...hrefs };
  const items: SidebarItem[] = [
    { label: 'Profile', href: to.profile, icon: <ProfileIcon />, current: current === 'profile' },
    { label: 'Devices', href: to.devices, icon: <DevicesIcon />, current: current === 'devices' },
    { label: 'Members', href: to.members, icon: <MembersIcon />, current: current === 'members' }
  ];
  // Only ADMINs can add members (`users.write`).
  if (user.role === 'ADMIN') items.push({ label: 'Add member', href: to.addMember, icon: <AddMemberIcon />, current: current === 'add-member' });

  const footer = (
    <div className="flex items-center gap-2 md:flex-col lg:items-stretch">
      <div className="flex items-center gap-3 lg:p-2">
        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-bg-subtle font-medium text-primary-fg-emphasis">
          {(user.display_name.trim()[0] ?? '?').toUpperCase()}
        </span>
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
