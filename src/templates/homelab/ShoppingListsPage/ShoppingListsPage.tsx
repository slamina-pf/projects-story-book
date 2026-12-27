import { useState, type ElementType, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { focusRingClasses } from '../../../components/variantStyles';
import type { ApiProblem, Me, ShoppingList, ShoppingListCreate, User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { alertMessageOf, alertVariantOf, can, fieldErrorsOf } from '../shared/problems';
import { listFields, ownerText, shoppingMessages, validateList, visibilityLabels, type ListErrors, type ListValues } from '../shared/shopping';
import { ShoppingListFields } from '../shared/ShoppingListFields';

/** Creating a list: `POST /shopping-lists`. */
export interface CreateListActions {
  /** Called with the new list once the form passes its checks. On success, open the list's page */
  onSubmit: (values: ShoppingListCreate) => void;
  /** The request is in flight: the button is disabled */
  submitting?: boolean;
  /** The API's error for the last attempt */
  error?: ApiProblem;
}

export interface ShoppingListsPageProps {
  /** The signed-in user, from `GET /users/me`: `shopping.write` shows "New list" */
  user: Me;
  /** The lists they can see, from `GET /shopping-lists` (every page loaded so far) */
  lists: ShoppingList[];
  /** The family's members, from `GET /users`: names of owners, and who a list can be shared with */
  members?: User[];
  /** Link to a list's page (`ShoppingListPage`), e.g. `(id) => '/shopping/' + id` */
  listHref: (id: string) => string;
  /** Creating a list; without it there is no "New list" button */
  create?: CreateListActions;
  /** A message above the lists, e.g. that the list the user was looking at was deleted */
  notice?: string;
  /** The API returned a `next_cursor`: shows "Show more lists" */
  hasMore?: boolean;
  /** Load the next page (`GET /shopping-lists?cursor=…`) */
  onLoadMore?: () => void;
  /** A page is loading: "Show more lists" is disabled */
  loading?: boolean;
  /** The API's error for the last time the lists were loaded */
  error?: ApiProblem;
  /** Element or component that renders links, e.g. Next.js `Link` (default `a`) */
  linkAs?: ElementType;
}

const empty: ListValues = { name: '', visibility: 'FAMILY', shared_with: [] };

const NewListForm = ({ user, members, create, onCancel }: { user: Me; members: User[]; create: CreateListActions; onCancel: () => void }) => {
  const { onSubmit, submitting = false, error } = create;
  const [values, setValues] = useState(empty);
  const [clientErrors, setClientErrors] = useState<ListErrors>({});
  const alert = alertMessageOf(error, shoppingMessages, listFields);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateList(values);
    setClientErrors(found);
    if (submitting || Object.keys(found).length > 0) return;
    const { visibility, shared_with } = values;
    onSubmit({ name: values.name.trim(), visibility, ...(visibility === 'SHARED' && { shared_with }) });
  };

  return (
    <Section title="New list">
      <form noValidate onSubmit={handleSubmit} className="grid gap-4">
        {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
        <ShoppingListFields
          values={values}
          onChange={(changes) => setValues({ ...values, ...changes })}
          errors={{ ...fieldErrorsOf(error), ...clientErrors }}
          members={members}
          ownerId={user.id}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" label={submitting ? 'Creating…' : 'Create list'} disabled={submitting} />
          <Button label="Cancel" variant="secondary" appearance="outline" disabled={submitting} onClick={onCancel} />
        </div>
      </form>
    </Section>
  );
};

const pendingText = (list: ShoppingList) => {
  if (list.open_items > 0) return `${list.open_items} to buy`;
  return list.checked_items > 0 ? 'All done' : 'Empty';
};

/** The shopping lists the user can see (`GET /shopping-lists`), with what is left to buy, and creating one. */
export const ShoppingListsPage = ({
  user,
  lists,
  members = [],
  listHref,
  create,
  notice,
  hasMore = false,
  onLoadMore,
  loading = false,
  error,
  linkAs: Link = 'a'
}: ShoppingListsPageProps) => {
  const [creating, setCreating] = useState(false);
  const canCreate = create && can(user.permissions, 'shopping.write');
  const alert = alertMessageOf(error, shoppingMessages, []);

  return (
    <PageShell title="Shopping" description="What there is to buy, up to date for everyone.">
      {notice && <Alert variant="info" message={notice} />}
      {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
      {canCreate && !creating && (
        <div>
          <Button label="New list" onClick={() => setCreating(true)} />
        </div>
      )}
      {canCreate && creating && <NewListForm user={user} members={members} create={create} onCancel={() => setCreating(false)} />}
      <Section title="Lists">
        {lists.length === 0 ? (
          <p className="text-fg-3">{loading ? 'Loading lists…' : canCreate ? 'No lists yet. Create the first one.' : 'No lists yet.'}</p>
        ) : (
          <ul className="grid gap-3">
            {lists.map((list) => {
              const owner = ownerText(list, user.id, members);
              return (
                <li key={list.id}>
                  <Link
                    href={listHref(list.id)}
                    className={[
                      'flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-foreground no-underline hover:bg-surface-2',
                      focusRingClasses
                    ].join(' ')}
                  >
                    <span className="grid min-w-0 gap-1">
                      <span className="font-medium wrap-anywhere">{list.name}</span>
                      <span className="text-sm text-fg-3">
                        {pendingText(list)}
                        {owner && ` · ${owner}`}
                      </span>
                    </span>
                    {list.visibility !== 'FAMILY' && <Badge label={visibilityLabels[list.visibility]} variant="secondary" appearance="outline" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {hasMore && onLoadMore && (
          <div>
            <Button label={loading ? 'Loading…' : 'Show more lists'} appearance="outline" variant="secondary" disabled={loading} onClick={onLoadMore} />
          </div>
        )}
      </Section>
    </PageShell>
  );
};
