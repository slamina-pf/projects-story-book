import { useId, useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { InputGroup } from '../../../components/InputGroup/InputGroup';
import type { ApiProblem, ItemCategory, ShoppingItemCreate } from '../apiTypes';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from '../shared/problems';
import { itemFields, MAX_ITEM_NAME, shoppingMessages } from '../shared/shopping';
import { ItemFields, type ItemDetails } from './ItemFields';

/** Adding items: `POST /shopping-lists/{id}/items`. */
export interface QuickAddActions {
  /** Called with each new item. The form empties at once, so several can be sent in a row */
  onSubmit: (values: ShoppingItemCreate) => void;
  /** The API's error for an item that couldn't be added */
  error?: ApiProblem;
  /** The item `error` is about: its values go back in the form unless something else was typed */
  failed?: ShoppingItemCreate;
}

const noDetails: ItemDetails = { quantity: '', note: '', category: 'OTHER' };

/** One field and Enter to add an item, with optional details (internal). */
export const QuickAdd = ({ onSubmit, error, failed }: QuickAddActions) => {
  const detailsId = `details-${useId()}`;
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [details, setDetails] = useState(noDetails);
  const [showDetails, setShowDetails] = useState(false);
  const [seenFailed, setSeenFailed] = useState<ShoppingItemCreate>();

  if (failed !== seenFailed) {
    setSeenFailed(failed);
    if (failed && !name) {
      setName(failed.name);
      setDetails({ quantity: failed.quantity ?? '', note: failed.note ?? '', category: failed.category ?? 'OTHER' });
      if (failed.quantity || failed.note || failed.category) setShowDetails(true);
    }
  }

  const apiErrors = fieldErrorsOf(error);
  // Field errors belong next to the fields only while the failed item is the one in the form.
  const showsFailed = Boolean(failed) && name === failed?.name;
  const alert = alertMessageOf(error, shoppingMessages, showsFailed ? itemFields : []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    nameRef.current?.focus();
    if (!trimmed) return;
    const quantity = details.quantity.trim();
    const note = details.note.trim();
    onSubmit({
      name: trimmed,
      ...(quantity && { quantity }),
      ...(note && { note }),
      ...(details.category !== 'OTHER' && { category: details.category as ItemCategory })
    });
    setName('');
    setDetails(noDetails);
  };

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Add an item" className="grid gap-4">
      {alert && <Alert variant={alertVariantOf(error)} heading={failed && `“${failed.name}” wasn’t added`} message={alert} />}
      <FormField label="Add an item" error={showsFailed ? apiErrors.name : undefined} invalid={showsFailed && Boolean(apiErrors.name)}>
        <InputGroup>
          <Input ref={nameRef} name="name" autoComplete="off" enterKeyHint="done" placeholder="Milk" maxLength={MAX_ITEM_NAME} value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" label="Add" />
        </InputGroup>
      </FormField>
      {showDetails && (
        <div id={detailsId} className="grid gap-4">
          <ItemFields values={details} onChange={(changes) => setDetails({ ...details, ...changes })} errors={showsFailed ? apiErrors : {}} />
        </div>
      )}
      <div>
        <Button
          label={showDetails ? 'Hide details' : 'Quantity, category, note'}
          variant="secondary"
          appearance="outline"
          size="small"
          aria-expanded={showDetails}
          aria-controls={showDetails ? detailsId : undefined}
          onClick={() => setShowDetails(!showDetails)}
        />
      </div>
    </form>
  );
};
