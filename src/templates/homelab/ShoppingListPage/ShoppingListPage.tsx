import { useEffect, useId, useRef, useState, type ElementType, type ReactNode } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { Checkbox } from '../../../components/Checkbox/Checkbox';
import { focusRingClasses } from '../../../components/variantStyles';
import type { ApiProblem, Me, ShoppingItem, ShoppingList, User } from '../apiTypes';
import { ConfirmAction } from '../shared/ConfirmAction';
import { EditIcon } from '../shared/icons';
import { PageShell, Section } from '../shared/layout';
import { alertMessageOf, alertVariantOf, can } from '../shared/problems';
import { groupByCategory, ownerText, shoppingMessages, visibilityLabels } from '../shared/shopping';
import { ItemForm, type ItemEditingActions } from './ItemForm';
import { ListSettings, type ListSettingsActions } from './ListSettings';
import { QuickAdd, type QuickAddActions } from './QuickAdd';

export interface ShoppingListPageProps {
  /** The signed-in user, from `GET /users/me`: decides what they can do with the list */
  user: Me;
  /** The list, from `GET /shopping-lists/{id}`; without it the page says it is loading */
  list?: ShoppingList;
  /** Every item of the list, from `GET /shopping-lists/{id}/items` (all pages) */
  items?: ShoppingItem[];
  /** The family's members, from `GET /users`: names, and who the list can be shared with */
  members?: User[];
  /** The list couldn't be loaded (404 `NOT_FOUND`…): shown instead of the page */
  loadError?: ApiProblem;
  /** Link back to `ShoppingListsPage` */
  backHref?: string;
  /** Element or component that renders links, e.g. Next.js `Link` (default `a`) */
  linkAs?: ElementType;
  /**
   * Check an item off or put it back: `PATCH …/items/{item_id}` with `checked`. Update `items`
   * at once and undo it if the request fails
   */
  onToggleItem?: (itemId: string, checked: boolean) => void;
  /** The API's error for checking an item off or clearing the checked ones */
  error?: ApiProblem;
  /** Close the `error` message; without it the message has no dismiss button */
  onDismissError?: () => void;
  /** Adding items; without it there is no form */
  add?: QuickAddActions;
  /** Editing and deleting items; without it there are no "Edit" buttons */
  editing?: ItemEditingActions;
  /** Remove every checked item (already confirmed): `POST /shopping-lists/{id}:clear-checked` */
  onClearChecked?: () => void;
  /** Clearing is in flight: its button is disabled */
  clearing?: boolean;
  /** Renaming, sharing and deleting the list; only shown to who may do it */
  settings?: ListSettingsActions;
  /** Open in shopping mode: large rows to check off with one hand, and nothing else */
  defaultShoppingMode?: boolean;
  /** Shopping mode was turned on or off, e.g. to remember it */
  onShoppingModeChange?: (on: boolean) => void;
}

const ItemRow = ({
  item,
  inputId,
  shopping,
  onToggle,
  onEdit
}: {
  item: ShoppingItem;
  inputId: string;
  shopping: boolean;
  onToggle?: (checked: boolean) => void;
  onEdit?: () => void;
}) => (
  <li className="flex items-center gap-2">
    <div className="min-w-0 flex-1">
      <Checkbox
        id={inputId}
        size={shopping ? 'large' : 'medium'}
        card={shopping}
        label={
          <span className="wrap-anywhere">
            <span className={item.checked ? 'text-fg-3 line-through' : 'font-medium'}>{item.name}</span>
            {item.quantity && <span className="text-fg-3"> · {item.quantity}</span>}
          </span>
        }
        description={item.note ? <span className="wrap-anywhere">{item.note}</span> : undefined}
        checked={item.checked}
        disabled={!onToggle}
        onChange={(e) => onToggle?.(e.target.checked)}
      />
    </div>
    {onEdit && <Button label={`Edit ${item.name}`} icon={<EditIcon />} iconOnly size="small" variant="secondary" appearance="text" onClick={onEdit} />}
  </li>
);

const Group = ({ title, children }: { title: string; children: ReactNode }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-2">
      <h3 id={id} className="text-sm font-medium text-fg-3">
        {title}
      </h3>
      <ul className="grid gap-2">{children}</ul>
    </section>
  );
};

/**
 * One shopping list: adding, checking off and editing its items, grouped by aisle with the
 * checked ones last; a shopping mode with large rows; and managing the list for who may.
 */
export const ShoppingListPage = ({
  user,
  list,
  items = [],
  members = [],
  loadError,
  backHref,
  linkAs: Link = 'a',
  onToggleItem,
  error,
  onDismissError,
  add,
  editing,
  onClearChecked,
  clearing = false,
  settings,
  defaultShoppingMode = false,
  onShoppingModeChange
}: ShoppingListPageProps) => {
  const idPrefix = useId();
  const inputId = (itemId: string) => `item-${idPrefix}-${itemId}`;
  const [shopping, setShopping] = useState(defaultShoppingMode);
  const focusNext = useRef<string | null>(null);

  const groups = groupByCategory(items.filter((item) => !item.checked));
  const checkedItems = items.filter((item) => item.checked);
  const inOrder = [...groups.flatMap((group) => group.items), ...checkedItems];

  // Checking an item off moves its row to another group, which drops the focus: give it to
  // the next row, so the list can be worked through with the keyboard.
  useEffect(() => {
    if (!focusNext.current) return;
    if (document.activeElement === document.body) document.getElementById(focusNext.current)?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [items]);

  const back = backHref && (
    <p>
      <Link href={backHref} className={['rounded-sm text-link hover:text-link-hover', focusRingClasses].join(' ')}>
        ← All lists
      </Link>
    </p>
  );

  if (loadError) {
    return (
      <PageShell title="Shopping list">
        {back}
        <Alert
          variant={alertVariantOf(loadError)}
          message={loadError.code === 'NOT_FOUND' ? 'This list doesn’t exist, or it isn’t shared with you.' : alertMessageOf(loadError, shoppingMessages, [])}
        />
      </PageShell>
    );
  }
  if (!list) {
    return (
      <PageShell title="Shopping list">
        <p className="text-fg-3" role="status">
          Loading list…
        </p>
      </PageShell>
    );
  }

  const canWrite = can(user.permissions, 'shopping.write');
  const isOwner = list.owner_id === user.id;
  // Same rules as the API: anyone who sees a family list may rename or delete it; who sees it is the owner's call.
  const canManage = canWrite && (isOwner || list.visibility === 'FAMILY');
  const alert = alertMessageOf(error, shoppingMessages, []);
  const openCount = items.length - checkedItems.length;

  const toggle = (item: ShoppingItem) => (checked: boolean) => {
    const index = inOrder.indexOf(item);
    const next = inOrder[index + 1] ?? inOrder[index - 1];
    focusNext.current = next ? inputId(next.id) : null;
    onToggleItem?.(item.id, checked);
  };
  const setMode = (on: boolean) => {
    setShopping(on);
    onShoppingModeChange?.(on);
  };

  const row = (item: ShoppingItem) =>
    canWrite && editing && !shopping && editing.itemId === item.id ? (
      <li key={item.id}>
        <ItemForm item={item} editing={editing} />
      </li>
    ) : (
      <ItemRow
        key={item.id}
        item={item}
        inputId={inputId(item.id)}
        shopping={shopping}
        onToggle={canWrite && onToggleItem ? toggle(item) : undefined}
        onEdit={canWrite && editing && !shopping ? () => editing.onEdit(item.id) : undefined}
      />
    );

  const about = [list.visibility !== 'FAMILY' && visibilityLabels[list.visibility], ownerText(list, user.id, members)].filter(Boolean).join(' · ');

  return (
    <PageShell title={<span className="wrap-anywhere">{list.name}</span>} description={about || undefined}>
      {!shopping && back}
      {alert && (
        // Sticky: in a long list, the row that failed can be far from the top of the page.
        <div className="sticky top-2 z-10">
          <Alert variant={alertVariantOf(error)} message={alert} onClose={onDismissError} />
        </div>
      )}
      {canWrite && (items.length > 0 || shopping) && (
        <div>
          <Button label={shopping ? 'Done shopping' : 'Start shopping'} appearance={shopping ? 'outline' : 'solid'} onClick={() => setMode(!shopping)} />
        </div>
      )}
      <Section
        title="To buy"
        description={
          <span role="status">
            {items.length === 0 ? 'Nothing on the list yet.' : openCount === 0 ? 'Everything is in the cart.' : `${openCount} left · ${checkedItems.length} in the cart`}
          </span>
        }
      >
        {canWrite && add && !shopping && <QuickAdd {...add} />}
        {groups.map((group) => (
          <Group key={group.category} title={group.label}>
            {group.items.map(row)}
          </Group>
        ))}
        {checkedItems.length > 0 && <Group title="In the cart">{checkedItems.map(row)}</Group>}
        {canWrite && onClearChecked && !shopping && (checkedItems.length > 0 || clearing) && (
          <div>
            <ConfirmAction
              label="Clear checked"
              confirmLabel="Yes, remove them"
              pendingLabel="Clearing…"
              message={`Remove ${checkedItems.length === 1 ? 'the checked item' : `the ${checkedItems.length} checked items`} from the list?`}
              variant="secondary"
              pending={clearing}
              onConfirm={onClearChecked}
            />
          </div>
        )}
      </Section>
      {canManage && settings && !shopping && <ListSettings list={list} members={members} canShare={isOwner} settings={settings} />}
    </PageShell>
  );
};
