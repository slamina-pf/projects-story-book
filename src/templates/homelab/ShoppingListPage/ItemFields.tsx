import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { Select } from '../../../components/Select/Select';
import type { ItemCategory, ShoppingItem } from '../apiTypes';
import { categories, categoryLabels, MAX_NOTE, MAX_QUANTITY } from '../shared/shopping';

/** The optional details of an item, as the forms edit them. */
export interface ItemDetails {
  quantity: string;
  note: string;
  category: ShoppingItem['category'];
}

/** Quantity, category and note, shared by adding and editing an item (internal). */
export const ItemFields = ({
  values,
  onChange,
  errors
}: {
  values: ItemDetails;
  onChange: (changes: Partial<ItemDetails>) => void;
  errors: Record<string, string>;
}) => (
  <>
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField label="Quantity" error={errors.quantity} invalid={Boolean(errors.quantity)}>
        <Input name="quantity" autoComplete="off" placeholder="2 L" maxLength={MAX_QUANTITY} value={values.quantity} onChange={(e) => onChange({ quantity: e.target.value })} />
      </FormField>
      <FormField label="Category" error={errors.category} invalid={Boolean(errors.category)}>
        <Select name="category" value={values.category} onChange={(e) => onChange({ category: e.target.value as ItemCategory })}>
          {/* A category newer than this library stays selected instead of silently changing */}
          {!Object.hasOwn(categoryLabels, values.category) && <option value={values.category}>{values.category}</option>}
          {categories.map((category) => (
            <option key={category} value={category}>
              {categoryLabels[category]}
            </option>
          ))}
        </Select>
      </FormField>
    </div>
    <FormField label="Note" error={errors.note} invalid={Boolean(errors.note)}>
      <Input name="note" autoComplete="off" maxLength={MAX_NOTE} value={values.note} onChange={(e) => onChange({ note: e.target.value })} />
    </FormField>
  </>
);
