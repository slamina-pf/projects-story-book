import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { Sidebar } from './Sidebar';

const icon = (d: string) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const items = [
  { label: 'Home', href: '#home', icon: icon('M3 11l9-8 9 8M5 10v10h14V10'), current: true },
  { label: 'Explore', href: '#explore', icon: icon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4') },
  { label: 'Messages', href: '#messages', icon: icon('M4 5h16v12H8l-4 3z') },
  { label: 'Settings', href: '#settings', icon: icon('M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 12h2M18 12h2M12 4v2M12 18v2') }
];

const Content = () => (
  <main className="grid max-w-3xl gap-4 p-6">
    <h1 className="text-3xl font-medium text-heading">Home</h1>
    <p className="text-fg-3">Resize the viewport: a column with labels on large screens, an icon rail on tablets, top and bottom bars on phones.</p>
  </main>
);

const meta = {
  title: 'Components/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    items,
    brand: { label: 'Acme', href: '#home', icon: icon('M12 3l9 16H3z') },
    children: <Content />
  }
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Account and settings pinned to the bottom (the top bar on phones) */
export const WithFooter: Story = { args: { footer: <Button label="Sign out" appearance="outline" variant="secondary" size="small" /> } };
export const WithoutBrand: Story = { args: { brand: undefined } };
export const NoCurrentPage: Story = { args: { items: items.map((item) => ({ ...item, current: false })) } };
export const Tablet: Story = { globals: { viewport: { value: 'tablet' } } };
export const Mobile: Story = { args: { footer: <Button label="Sign out" appearance="outline" variant="secondary" size="small" /> }, globals: { viewport: { value: 'mobile1' } } };
