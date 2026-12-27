// Outline icons for the homelab templates (24×24, stroke = currentColor, decorative).

const Icon = ({ d }: { d: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const HomeIcon = () => <Icon d="M3 11.5 12 4l9 7.5M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5" />;
export const ProfileIcon = () => <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0" />;
export const DevicesIcon = () => <Icon d="M3 5h14v9H3zM7 18h6M10 14v4M17 9h4v11h-4z" />;
export const MembersIcon = () => <Icon d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6" />;
export const AddMemberIcon = () => <Icon d="M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20a6.5 6.5 0 0 1 12.2-3.2M19 14v6M16 17h6" />;
export const AuditIcon = () => <Icon d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6zM9 12l2 2 4-4" />;
export const SignOutIcon = () => <Icon d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />;
export const ShoppingIcon = () => <Icon d="M3 4h2.5l2.3 11h10l2.2-8H6.3M9.5 20.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM16.5 20.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />;
export const EditIcon = () => <Icon d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5" />;
