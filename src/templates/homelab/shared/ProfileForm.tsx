import { useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { Select } from '../../../components/Select/Select';
import type { ApiProblem, MemberUpdate, Role, User } from '../apiTypes';
import { alertMessageOf, alertVariantOf, fieldErrorsOf, roleLabels, todayIso } from './problems';

/** Saving profile changes: `PATCH /users/me`, or `PATCH /users/{id}` for ADMINs. */
export interface ProfileFormActions<T> {
  /** Called with only the fields that changed (JSON Merge Patch); not called when nothing changed */
  onSubmit: (changes: T) => void;
  /** The request is in flight: the button is disabled */
  submitting?: boolean;
  /** The API's error for the last attempt (422, 409 `LAST_ADMIN`…) */
  error?: ApiProblem;
  /** The last save worked: shows "Saved" above the form */
  saved?: boolean;
}

// Same rules as the API (DisplayName, CalendarColor, BirthDate).
const MAX_NAME = 100;
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
const MIN_BIRTH = '1900-01-01';
const roles: Role[] = ['ADULT', 'CHILD', 'GUEST', 'ADMIN'];

const messages: Record<string, string> = {
  FORBIDDEN: 'Only a family admin can change members.',
  NOT_FOUND: 'This member doesn’t exist or isn’t in your family.',
  SERVICE_UNAVAILABLE: 'Saving is unavailable right now. Try again in a moment.'
};

type Field = 'display_name' | 'calendar_color' | 'birth_date' | 'role';
type Values = { display_name: string; calendar_color: string; birth_date: string; role: Role };

const valuesOf = (user: User): Values => ({
  display_name: user.display_name,
  // The colour input only accepts lowercase `#rrggbb`.
  calendar_color: user.calendar_color.toLowerCase(),
  birth_date: user.birth_date ?? '',
  role: user.role
});

interface ProfileFormProps {
  user: User;
  actions: ProfileFormActions<MemberUpdate>;
  /** Show the role select (ADMINs editing a member) */
  withRole?: boolean;
  /** The role can't be changed (an ADMIN editing themselves): shown disabled */
  roleLocked?: boolean;
  submitLabel?: string;
}

const Form = ({ user, actions, withRole = false, roleLocked = false, submitLabel = 'Save changes' }: ProfileFormProps) => {
  const { onSubmit, submitting = false, error, saved = false } = actions;
  const initial = valuesOf(user);
  const [values, setValues] = useState<Values>(initial);
  const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});
  const [unchanged, setUnchanged] = useState(false);
  const today = todayIso();

  const apiFields = fieldErrorsOf(error);
  if (error?.code === 'LAST_ADMIN') apiFields.role = 'The family needs at least one active admin. Make someone else an admin first.';
  if (error?.code === 'CANNOT_CHANGE_SELF') apiFields.role = 'You can’t change your own role.';
  const onField = error?.code === 'LAST_ADMIN' || error?.code === 'CANNOT_CHANGE_SELF';
  const alert = onField ? null : alertMessageOf(error, messages, ['display_name', 'calendar_color', 'birth_date', 'role']);

  const validate = () => {
    const found: Partial<Record<Field, string>> = {};
    if (!values.display_name.trim()) found.display_name = 'Enter the name to show in the app.';
    if (!COLOR_PATTERN.test(values.calendar_color)) found.calendar_color = 'Choose a colour.';
    if (values.birth_date && (values.birth_date < MIN_BIRTH || values.birth_date > today)) found.birth_date = 'Enter a date between 1900 and today.';
    return found;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setClientErrors(found);
    if (Object.keys(found).length > 0) return;
    const changes: MemberUpdate = {};
    const name = values.display_name.trim();
    if (name !== initial.display_name) changes.display_name = name;
    if (values.calendar_color !== initial.calendar_color) changes.calendar_color = values.calendar_color.toUpperCase();
    if (values.birth_date !== initial.birth_date) changes.birth_date = values.birth_date || null;
    if (withRole && !roleLocked && values.role !== initial.role) changes.role = values.role;
    const nothing = Object.keys(changes).length === 0;
    setUnchanged(nothing);
    if (!nothing) onSubmit(changes);
  };

  const errorOf = (field: Field) => clientErrors[field] ?? apiFields[field];
  const set = (field: Field) => (e: { target: { value: string } }) => {
    setUnchanged(false);
    setValues({ ...values, [field]: e.target.value });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {saved && !error && <Alert variant="success" message="Changes saved." />}
      {unchanged && <Alert variant="info" message="Nothing changed, so there was nothing to save." />}
      {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
      <FormField label="Display name" description="The name shown in the app." error={errorOf('display_name')} invalid={Boolean(errorOf('display_name'))}>
        <Input name="display_name" autoComplete="off" maxLength={MAX_NAME} value={values.display_name} onChange={set('display_name')} />
      </FormField>
      <FormField label="Calendar colour" description="Used for events on the family calendar." error={errorOf('calendar_color')} invalid={Boolean(errorOf('calendar_color'))}>
        <Input name="calendar_color" type="color" value={values.calendar_color} onChange={set('calendar_color')} />
      </FormField>
      <FormField label="Birthday" description="Optional. Shown on the calendar. Clear it to remove it." error={errorOf('birth_date')} invalid={Boolean(errorOf('birth_date'))}>
        <Input name="birth_date" type="date" min={MIN_BIRTH} max={today} value={values.birth_date} onChange={set('birth_date')} />
      </FormField>
      {withRole && (
        <FormField
          label="Role"
          description={roleLocked ? 'You can’t change your own role.' : 'Changing it signs them out everywhere, so their next sign-in gets the new permissions.'}
          error={errorOf('role')}
          invalid={Boolean(errorOf('role'))}
        >
          <Select name="role" value={values.role} onChange={set('role')} disabled={roleLocked}>
            {roles.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </Select>
        </FormField>
      )}
      <div>
        <Button type="submit" label={submitting ? 'Saving…' : submitLabel} disabled={submitting} />
      </div>
    </form>
  );
};

/**
 * Display name, calendar colour, birthday (and role for ADMINs) of `ProfilePage` and
 * `MemberDetailPage` (internal). Starts over from `user` whenever the saved values change.
 */
export const ProfileForm = (props: ProfileFormProps) => {
  const { display_name, calendar_color, birth_date, role } = props.user;
  return <Form key={[props.user.id, display_name, calendar_color, birth_date, role].join('|')} {...props} />;
};
