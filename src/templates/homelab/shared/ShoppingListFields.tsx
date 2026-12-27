import { useId } from 'react';
import { Checkbox } from '../../../components/Checkbox/Checkbox';
import { FormField, FormGroup } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { Radio } from '../../../components/Radio/Radio';
import type { User, Visibility } from '../apiTypes';
import { MAX_LIST_NAME, type ListErrors, type ListValues } from './shopping';

const options: { value: Visibility; label: string; description: string }[] = [
  { value: 'FAMILY', label: 'The whole family', description: 'Everyone except guests.' },
  { value: 'SHARED', label: 'Only some people', description: 'They can add and check off items, but not rename or delete the list.' },
  { value: 'PRIVATE', label: 'Only me', description: 'Nobody else sees it.' }
];

/** Fields shared by the "new list" and "list settings" forms (internal). */
export const ShoppingListFields = ({
  values,
  onChange,
  errors,
  members,
  ownerId,
  showAudience = true
}: {
  values: ListValues;
  onChange: (changes: Partial<ListValues>) => void;
  errors: ListErrors;
  members: User[];
  ownerId: string;
  showAudience?: boolean;
}) => {
  const group = `visibility-${useId()}`;
  // The API refuses guests and deactivated members, but keeps someone deactivated after the
  // list was shared: they stay in the choices so they can be taken off.
  const people = members.filter(
    (member) => member.id !== ownerId && ((member.is_active && member.role !== 'GUEST') || values.shared_with.includes(member.id))
  );
  const toggle = (id: string, on: boolean) =>
    onChange({ shared_with: on ? [...values.shared_with, id] : values.shared_with.filter((other) => other !== id) });

  return (
    <>
      <FormField label="List name" error={errors.name} invalid={Boolean(errors.name)}>
        <Input name="name" autoComplete="off" maxLength={MAX_LIST_NAME} value={values.name} onChange={(e) => onChange({ name: e.target.value })} />
      </FormField>
      {showAudience && (
        <FormGroup legend="Who can see it" error={errors.visibility} invalid={Boolean(errors.visibility)}>
          {options.map((option) => (
            <Radio
              key={option.value}
              name={group}
              value={option.value}
              label={option.label}
              description={option.value === 'SHARED' && people.length === 0 ? 'There’s nobody else to share with yet.' : option.description}
              disabled={option.value === 'SHARED' && people.length === 0 && values.visibility !== 'SHARED'}
              checked={values.visibility === option.value}
              onChange={() => onChange({ visibility: option.value })}
            />
          ))}
        </FormGroup>
      )}
      {showAudience && values.visibility === 'SHARED' && (
        <FormGroup legend="Share with" error={errors.shared_with} invalid={Boolean(errors.shared_with)}>
          {people.map((member) => (
            <Checkbox
              key={member.id}
              label={member.is_active ? member.display_name : `${member.display_name} (deactivated)`}
              checked={values.shared_with.includes(member.id)}
              onChange={(e) => toggle(member.id, e.target.checked)}
            />
          ))}
        </FormGroup>
      )}
    </>
  );
};
