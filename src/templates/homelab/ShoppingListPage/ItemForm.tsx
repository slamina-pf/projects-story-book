import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import type { ApiProblem, ItemCategory, ShoppingItem, ShoppingItemUpdate } from '../apiTypes';
import { ConfirmAction } from '../shared/ConfirmAction';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from '../shared/problems';
import { itemFields, MAX_ITEM_NAME, shoppingMessages } from '../shared/shopping';
import { ItemFields, type ItemDetails } from './ItemFields';

/** Editing and deleting items: `PATCH` and `DELETE /shopping-lists/{id}/items/{item_id}`. */
export interface ItemEditingActions {
  /** The item whose form is open; clear it once the item is saved or deleted */
  itemId?: string | null;
  /** "Edit" was pressed: set `itemId` */
  onEdit: (itemId: string) => void;
  /** The form was closed without saving: clear `itemId` and `error` */
  onCancel: () => void;
  /** Save only the fields that changed */
  onSubmit: (itemId: string, changes: ShoppingItemUpdate) => void;
  /** Delete the item (already confirmed) */
  onDelete: (itemId: string) => void;
  /** A request is in flight: the buttons are disabled */
  submitting?: boolean;
  /** The API's error for the last attempt */
  error?: ApiProblem;
}

type Values = ItemDetails & { name: string };

/** The form that replaces an item's row while it is edited (internal). */
export const ItemForm = ({ item, editing }: { item: ShoppingItem; editing: ItemEditingActions }) => {
  const { onCancel, onSubmit, onDelete, submitting = false, error } = editing;
  const nameRef = useRef<HTMLInputElement>(null);
  // Only what was typed: a change someone else makes meanwhile shows up and isn't undone on save.
  const [draft, setDraft] = useState<Partial<Values>>({});
  const [nameMissing, setNameMissing] = useState(false);

  useEffect(() => nameRef.current?.focus(), []);

  const values: Values = { name: item.name, quantity: item.quantity ?? '', note: item.note ?? '', category: item.category, ...draft };
  const change = (changes: Partial<Values>) => setDraft({ ...draft, ...changes });
  const apiErrors = fieldErrorsOf(error);
  const nameError = nameMissing ? 'Enter what to buy.' : apiErrors.name;
  const alert = alertMessageOf(error, shoppingMessages, itemFields);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const name = values.name.trim();
    setNameMissing(!name);
    if (!name) return;
    const quantity = values.quantity.trim() || null;
    const note = values.note.trim() || null;
    const changes: ShoppingItemUpdate = {
      ...(name !== item.name && { name }),
      ...(quantity !== item.quantity && { quantity }),
      ...(note !== item.note && { note }),
      ...(values.category !== item.category && { category: values.category as ItemCategory })
    };
    if (Object.keys(changes).length === 0) onCancel();
    else onSubmit(item.id, changes);
  };

  return (
    <form noValidate onSubmit={handleSubmit} aria-label={`Edit ${item.name}`} className="grid gap-4 rounded-xl border border-border bg-background p-4">
      {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
      <FormField label="Item" error={nameError} invalid={Boolean(nameError)}>
        <Input ref={nameRef} name="name" autoComplete="off" maxLength={MAX_ITEM_NAME} value={values.name} onChange={(e) => change({ name: e.target.value })} />
      </FormField>
      <ItemFields values={values} onChange={change} errors={apiErrors} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" label={submitting ? 'Saving…' : 'Save'} disabled={submitting} />
        <Button label="Close" variant="secondary" appearance="outline" disabled={submitting} onClick={onCancel} />
        {!submitting && (
          <ConfirmAction label="Delete item" confirmLabel="Yes, delete" pendingLabel="Deleting…" message={`Delete “${item.name}” from the list?`} onConfirm={() => onDelete(item.id)} />
        )}
      </div>
    </form>
  );
};
