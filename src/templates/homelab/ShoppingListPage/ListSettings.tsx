import { useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import type { ApiProblem, ShoppingList, ShoppingListUpdate, User } from '../apiTypes';
import { ConfirmAction } from '../shared/ConfirmAction';
import { Section } from '../shared/layout';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from '../shared/problems';
import { listFields, shoppingMessages, validateList, type ListErrors, type ListValues } from '../shared/shopping';
import { ShoppingListFields } from '../shared/ShoppingListFields';

/** Managing the list: `PATCH` and `DELETE /shopping-lists/{id}`. */
export interface ListSettingsActions {
  /** Save only the fields that changed */
  onSubmit: (changes: ShoppingListUpdate) => void;
  /** Delete the list with everything on it (already confirmed) */
  onDelete: () => void;
  /** Saving is in flight: the buttons are disabled */
  submitting?: boolean;
  /** Deleting is in flight: the buttons are disabled */
  deleting?: boolean;
  /** The API's error for the last attempt to save or delete */
  error?: ApiProblem;
  /** The last changes were saved: shows a confirmation. Set it to false when saving again */
  saved?: boolean;
}

const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** Name, audience and deletion of a list, for who may manage it (internal). */
export const ListSettings = ({
  list,
  members,
  canShare,
  settings
}: {
  list: ShoppingList;
  members: User[];
  canShare: boolean;
  settings: ListSettingsActions;
}) => {
  const { onSubmit, onDelete, submitting = false, deleting = false, error, saved = false } = settings;
  // Only what was changed here, so live updates of the list show up in the untouched fields.
  const [draft, setDraft] = useState<Partial<ListValues>>({});
  const [clientErrors, setClientErrors] = useState<ListErrors>({});
  const [wasSaved, setWasSaved] = useState(saved);
  if (saved !== wasSaved) {
    setWasSaved(saved);
    if (saved) setDraft({});
  }

  const values: ListValues = { name: list.name, visibility: list.visibility, shared_with: list.shared_with, ...draft };
  const alert = alertMessageOf(error, shoppingMessages, listFields);
  const busy = submitting || deleting;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateList(values);
    // A list can already be shared with nobody (they left the family): that only matters when changing it.
    if (!draft.visibility && !draft.shared_with) delete found.shared_with;
    setClientErrors(found);
    if (busy || Object.keys(found).length > 0) return;
    const name = values.name.trim();
    const { visibility, shared_with } = values;
    const changes: ShoppingListUpdate = {
      ...(name !== list.name && { name }),
      ...(canShare && visibility !== list.visibility && { visibility }),
      ...(canShare && visibility === 'SHARED' && !sameIds(shared_with, list.shared_with) && { shared_with })
    };
    if (Object.keys(changes).length > 0) onSubmit(changes);
  };

  return (
    <Section title="List settings" description={canShare ? undefined : 'Only the person who created the list can change who sees it.'}>
      <form noValidate onSubmit={handleSubmit} className="grid gap-4">
        {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
        {saved && !error && <Alert variant="success" message="List saved." />}
        <ShoppingListFields
          values={values}
          onChange={(changes) => setDraft({ ...draft, ...changes })}
          errors={{ ...fieldErrorsOf(error), ...clientErrors }}
          members={members}
          ownerId={list.owner_id}
          showAudience={canShare}
        />
        <div>
          <Button type="submit" label={submitting ? 'Saving…' : 'Save list'} disabled={busy} />
        </div>
      </form>
      <div>
        <ConfirmAction
          label="Delete list"
          confirmLabel="Yes, delete it"
          pendingLabel="Deleting…"
          message={`Delete “${list.name}” and everything on it? This can’t be undone.`}
          pending={deleting}
          onConfirm={onDelete}
        />
      </div>
    </Section>
  );
};
