import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingPortal,
  FloatingTree,
  offset,
  safePolygon,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListItem,
  useListNavigation,
  useMergeRefs,
  useRole,
  useTypeahead,
  type Placement
} from '@floating-ui/react';
import { createContext, useContext, useEffect, useRef, useState, type HTMLProps, type ReactNode } from 'react';
import { appearanceClasses, buttonBaseClasses, buttonSizeClasses, focusRingClasses, type Appearance, type ButtonSize, type ThemeVariant } from '../variantStyles';

/** One entry of a Menu. */
export type MenuEntry =
  | {
      type?: 'item';
      /** Item text (also used for type-ahead) */
      label: string;
      /** Click handler */
      onClick?: () => void;
      /** Renders the item as a link */
      href?: string;
      /** Icon before the label */
      icon?: ReactNode;
      /** Smaller secondary text under the label */
      description?: string;
      /** Not selectable */
      disabled?: boolean;
      /** Current item (e.g. the current page) */
      active?: boolean;
      /** Checkable item: true/false shows the check mark state */
      selected?: boolean;
      /** Theme color, e.g. 'danger' for destructive actions */
      variant?: ThemeVariant;
      /** Nested entries: makes this item open a submenu */
      items?: MenuEntry[];
    }
  | { type: 'header'; label: string }
  | { type: 'divider' }
  | { type: 'text'; content: ReactNode };

export interface MenuProps {
  /** Text of the trigger button */
  label: string;
  /** Menu entries: items, headers, dividers, text, submenus */
  items: MenuEntry[];
  /** Theme color of the trigger button */
  variant?: ThemeVariant;
  /** Style of the trigger button */
  appearance?: Appearance;
  /** Size of the trigger button */
  size?: ButtonSize;
  /** Where the menu opens relative to the trigger (it flips automatically when there's no room) */
  placement?: Placement;
  /**
   * When the menu closes on its own (Bootstrap `autoClose`): `true` on item click and outside click,
   * `'inside'` only on item click, `'outside'` only on outside click, `false` never. Escape and the
   * trigger always close it.
   */
  autoClose?: boolean | 'inside' | 'outside';
  /** Frosted, semi-transparent panel (Bootstrap `.menu-translucent`) */
  translucent?: boolean;
  /** Cap the height at 80% of the viewport and scroll (Bootstrap `.menu-scrollable`) */
  scrollable?: boolean;
  /** Called when the menu opens or closes */
  onOpenChange?: (open: boolean) => void;
}

/*
 * Bootstrap 6 .menu (scss/_menu.scss): panel min-width 10rem, padding .25rem, gap .125rem, font-size
 * sm, radius .75rem, translucent border, large shadow, enters with opacity + scale(.95).
 * Items: padding .25rem .75rem, gap .5rem, radius .5rem; hover bg-1; keyboard focus inverts
 * (gray-700/white, dark gray-200/gray-900); active = primary fill; disabled fg-3; selected semibold
 * with a check; headers sm in fg-3; dividers translucent; descriptions xs at 65% opacity.
 */
const panelClasses =
  'z-[1000] flex min-w-40 max-w-[calc(100vw-1rem)] flex-col gap-0.5 rounded-xl border border-foreground/15 p-1 font-sans text-sm text-foreground shadow-lg outline-none transition-[opacity,scale] duration-150 starting:scale-95 starting:opacity-0';

const itemClasses =
  'flex w-full cursor-pointer items-start gap-2 rounded-lg border-0 bg-transparent px-3 py-1 text-start text-foreground no-underline outline-none hover:bg-surface-1 focus-visible:bg-gray-700 focus-visible:text-white dark:focus-visible:bg-gray-200 dark:focus-visible:text-gray-900 aria-disabled:pointer-events-none aria-disabled:text-fg-3';

const itemVariantClasses: Record<ThemeVariant, string> = {
  primary: 'text-primary-fg-emphasis hover:bg-primary-bg-subtle',
  accent: 'text-accent-fg-emphasis hover:bg-accent-bg-subtle',
  secondary: 'text-secondary-fg-emphasis hover:bg-secondary-bg-subtle',
  success: 'text-success-fg-emphasis hover:bg-success-bg-subtle',
  danger: 'text-danger-fg-emphasis hover:bg-danger-bg-subtle',
  warning: 'text-warning-fg-emphasis hover:bg-warning-bg-subtle',
  info: 'text-info-fg-emphasis hover:bg-info-bg-subtle',
  inverse: 'text-inverse-fg-emphasis hover:bg-inverse-bg-subtle'
};

const activeClasses = 'bg-blue-600 text-white hover:bg-blue-700';

const Caret = ({ direction }: { direction: 'down' | 'end' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className={['size-3 shrink-0', direction === 'end' ? 'ms-auto self-center -rotate-90 rtl:rotate-90' : ''].join(' ')}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m3 6 5 5 5-5" />
  </svg>
);

const Check = ({ visible }: { visible: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className={['ms-auto size-4 shrink-0 self-center', visible ? 'visible' : 'invisible'].join(' ')} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
);

/** Shared with every item of one menu level. */
const MenuLevelContext = createContext<{
  getItemProps: (props?: HTMLProps<HTMLElement>) => Record<string, unknown>;
  activeIndex: number | null;
  closeOnSelect: boolean;
}>({ getItemProps: () => ({}), activeIndex: null, closeOnSelect: true });

type ItemEntry = Extract<MenuEntry, { label: string; type?: 'item' }>;

const MenuItem = ({ entry }: { entry: ItemEntry }) => {
  const { getItemProps, activeIndex, closeOnSelect } = useContext(MenuLevelContext);
  const { ref, index } = useListItem({ label: entry.disabled ? null : entry.label });
  const tree = useFloatingTree();
  const isActive = index === activeIndex;
  const checkable = entry.selected !== undefined;

  const className = [
    itemClasses,
    entry.active ? activeClasses : entry.variant ? itemVariantClasses[entry.variant] : '',
    entry.selected ? 'font-semibold' : ''
  ].join(' ');

  const content = (
    <>
      {entry.icon && (
        <span aria-hidden="true" className="mt-0.5 flex w-4 shrink-0 [&_svg]:size-4">
          {entry.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-col">
        <span>{entry.label}</span>
        {entry.description && <small className="text-xs font-normal opacity-65">{entry.description}</small>}
      </span>
      {checkable && <Check visible={!!entry.selected} />}
    </>
  );

  const props = getItemProps({
    onClick() {
      entry.onClick?.();
      if (closeOnSelect) tree?.events.emit('click');
    }
  });

  const shared = {
    ...props,
    ref,
    tabIndex: isActive ? 0 : -1,
    role: checkable ? 'menuitemcheckbox' : 'menuitem',
    'aria-checked': checkable ? !!entry.selected : undefined,
    'aria-disabled': entry.disabled || undefined,
    className
  };

  return entry.href ? (
    <a {...shared} href={entry.disabled ? undefined : entry.href} aria-current={entry.active ? 'page' : undefined}>
      {content}
    </a>
  ) : (
    <button {...shared} type="button">
      {content}
    </button>
  );
};

const MenuEntries = ({ entries }: { entries: MenuEntry[] }) => (
  <>
    {entries.map((entry, i) => {
      if (entry.type === 'header') {
        return (
          <div key={i} role="presentation" className="px-3 py-1 text-sm text-fg-3">
            {entry.label}
          </div>
        );
      }
      if (entry.type === 'divider') return <hr key={i} className="mx-1 my-0.5 h-0 border-0 border-t border-foreground/15" />;
      if (entry.type === 'text') {
        return (
          <div key={i} role="presentation" className="px-3 py-1 text-fg-2">
            {entry.content}
          </div>
        );
      }
      return entry.items?.length ? <MenuLevel key={i} entry={entry} /> : <MenuItem key={i} entry={entry} />;
    })}
  </>
);

interface MenuLevelProps {
  /** Present for submenus: the parent item that opens this level */
  entry?: ItemEntry;
  /** Present for the root menu */
  root?: Omit<MenuProps, 'items'> & { items: MenuEntry[] };
}

/** One menu level (root or submenu), following Floating UI's nested-menu pattern. */
const MenuLevel = ({ entry, root }: MenuLevelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);
  const parent = useContext(MenuLevelContext);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const parentId = useFloatingParentNodeId();
  const item = useListItem({ label: entry?.label ?? null });
  const isNested = parentId != null;
  const autoClose = root?.autoClose ?? true;
  const entries = entry?.items ?? root?.items ?? [];

  const setOpen = (open: boolean) => {
    setIsOpen(open);
    if (root) root.onOpenChange?.(open);
  };

  const { floatingStyles, refs, context } = useFloating<HTMLElement>({
    nodeId,
    open: isOpen,
    onOpenChange: setOpen,
    placement: isNested ? 'right-start' : (root?.placement ?? 'bottom-start'),
    middleware: [offset({ mainAxis: isNested ? 4 : 4, alignmentAxis: isNested ? -5 : 0 }), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate
  });

  const hover = useHover(context, { enabled: isNested, delay: { open: 100 }, handleClose: safePolygon({ blockPointerEvents: true }) });
  const click = useClick(context, { toggle: !isNested, ignoreMouse: isNested });
  const role = useRole(context, { role: 'menu' });
  const dismiss = useDismiss(context, { bubbles: true, outsidePress: autoClose === true || autoClose === 'outside' });
  const listNavigation = useListNavigation(context, { listRef: elementsRef, activeIndex, nested: isNested, onNavigate: setActiveIndex });
  const typeahead = useTypeahead(context, { listRef: labelsRef, onMatch: isOpen ? setActiveIndex : undefined, activeIndex });
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([hover, click, role, dismiss, listNavigation, typeahead]);

  // An item was chosen somewhere in the tree: close every level.
  useEffect(() => {
    if (!tree) return;
    const close = () => setOpen(false);
    tree.events.on('click', close);
    return () => tree.events.off('click', close);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree]);

  const triggerRef = useMergeRefs([refs.setReference, item.ref]);
  const isParentActive = isNested && item.index === parent.activeIndex;

  const trigger = isNested ? (
    <button
      ref={triggerRef}
      type="button"
      tabIndex={isParentActive ? 0 : -1}
      role="menuitem"
      aria-disabled={entry?.disabled || undefined}
      data-open={isOpen ? '' : undefined}
      className={[itemClasses, 'data-open:bg-surface-1', entry?.variant ? itemVariantClasses[entry.variant] : ''].join(' ')}
      {...getReferenceProps(parent.getItemProps())}
    >
      {entry?.icon && (
        <span aria-hidden="true" className="mt-0.5 flex w-4 shrink-0 [&_svg]:size-4">
          {entry.icon}
        </span>
      )}
      <span>{entry?.label}</span>
      <Caret direction="end" />
    </button>
  ) : (
    <button
      ref={triggerRef}
      type="button"
      className={[
        buttonBaseClasses,
        buttonSizeClasses[root?.size ?? 'medium'],
        appearanceClasses[root?.appearance ?? 'solid'][root?.variant ?? 'primary'],
        focusRingClasses
      ].join(' ')}
      {...getReferenceProps()}
    >
      {root?.label}
      <Caret direction="down" />
    </button>
  );

  return (
    <FloatingNode id={nodeId}>
      {trigger}
      <MenuLevelContext.Provider value={{ getItemProps, activeIndex, closeOnSelect: autoClose === true || autoClose === 'inside' }}>
        <FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
          {isOpen && (
            <FloatingPortal>
              <FloatingFocusManager context={context} modal={false} initialFocus={isNested ? -1 : 0} returnFocus={!isNested}>
                <div
                  ref={refs.setFloating}
                  style={floatingStyles}
                  className={[
                    panelClasses,
                    root?.translucent ? 'bg-background/80 backdrop-blur-[5px] backdrop-saturate-[1.8]' : 'bg-background',
                    root?.scrollable ? 'max-h-[80dvh] overflow-y-auto' : ''
                  ].join(' ')}
                  {...getFloatingProps()}
                >
                  <MenuEntries entries={entries} />
                </div>
              </FloatingFocusManager>
            </FloatingPortal>
          )}
        </FloatingList>
      </MenuLevelContext.Provider>
    </FloatingNode>
  );
};

/**
 * Bootstrap 6 Menu (formerly Dropdown): a button that opens a list of actions or links.
 * Keyboard: ↓/↑ move, Home/End jump, type a letter to jump to an item, → / ← open and close
 * submenus (mirrored in RTL), Enter/Space choose, Escape closes and returns focus to the button.
 */
export const Menu = ({ items, ...rest }: MenuProps) => {
  const parentId = useFloatingParentNodeId();
  const level = <MenuLevel root={{ ...rest, items }} />;
  return parentId == null ? <FloatingTree>{level}</FloatingTree> : level;
};
