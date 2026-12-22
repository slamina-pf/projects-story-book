import { useId, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { Checkbox } from '../../../components/Checkbox/Checkbox';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { PasswordStrength } from '../../../components/PasswordStrength/PasswordStrength';
import { Select } from '../../../components/Select/Select';
import type { ApiProblem, Role, User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { alertMessageOf, alertVariantOf, fieldErrorsOf, roleLabels } from '../shared/problems';

/** The body of `POST /users`. */
export interface AddMemberValues {
  username: string;
  display_name: string;
  password: string;
  role: Role;
  /** They must choose their own password at first sign-in (on by default) */
  must_change_password: boolean;
}

export interface AddMemberPageProps {
  /** Called with the new member once the form passes its checks */
  onSubmit: (values: AddMemberValues) => void;
  /** The request is in flight: the button is disabled */
  submitting?: boolean;
  /** The API's error for the last attempt (409 `USERNAME_TAKEN`, 403, 422, 503…) */
  error?: ApiProblem;
  /** The member the API just created: shows a confirmation instead of the form */
  created?: User;
  /** "Add another member" on the confirmation: clear `created` and show an empty form */
  onAddAnother?: () => void;
  /** Link to a member's page, for "View member" on the confirmation, e.g. `(id) => '/members/' + id` */
  memberHref?: (id: string) => string;
}

// Same rules as the API (USERNAME_PATTERN, Password, display_name).
const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;
const MAX_NAME = 100;

const roleDescriptions: Record<Role, string> = {
  ADMIN: 'Manages the family: adds and manages members, sees the security log.',
  ADULT: 'A grown-up member of the family.',
  CHILD: 'A child in the family.',
  GUEST: 'A visitor with limited access.'
};

const roles: Role[] = ['ADULT', 'CHILD', 'GUEST', 'ADMIN'];

const messages: Record<string, string> = {
  FORBIDDEN: 'Only a family admin can add members.',
  SERVICE_UNAVAILABLE: 'Adding members is unavailable right now. Try again in a moment.'
};

type Field = keyof AddMemberValues;
const empty: AddMemberValues = { username: '', display_name: '', password: '', role: 'ADULT', must_change_password: true };

/** Form to add a family member (`POST /users`, admins only), with the API's rules and error states. */
export const AddMemberPage = ({ onSubmit, submitting = false, error, created, onAddAnother, memberHref }: AddMemberPageProps) => {
  const passwordId = `member-password-${useId()}`;
  const [values, setValues] = useState<AddMemberValues>(empty);
  const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});

  if (created) {
    return (
      <PageShell title="Add a family member">
        <Alert
          variant="success"
          heading={`${created.display_name} was added`}
          message={
            created.must_change_password
              ? `They can sign in with the username “${created.username}” and the password you chose, then choose their own.`
              : `They can sign in with the username “${created.username}” and the password you chose.`
          }
        />
        {(onAddAnother || memberHref) && (
          <div className="flex flex-wrap gap-2">
            {memberHref && <Button label="View member" appearance="outline" href={memberHref(created.id)} />}
            {onAddAnother && (
              <Button
                label="Add another member"
                onClick={() => {
                  setValues(empty);
                  setClientErrors({});
                  onAddAnother();
                }}
              />
            )}
          </div>
        )}
      </PageShell>
    );
  }

  const apiFields = fieldErrorsOf(error);
  if (error?.code === 'USERNAME_TAKEN') apiFields.username = 'That username is already taken. Choose another.';
  const alert = error?.code === 'USERNAME_TAKEN' ? null : alertMessageOf(error, messages, ['username', 'display_name', 'password', 'role']);

  const validate = () => {
    const found: Partial<Record<Field, string>> = {};
    const username = values.username.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(username)) found.username = 'Use 3–32 lowercase letters, digits, “.”, “_” or “-”.';
    if (!values.display_name.trim()) found.display_name = 'Enter the name to show in the app.';
    if (values.password.length < MIN_PASSWORD) found.password = `Use at least ${MIN_PASSWORD} characters.`;
    else if (!values.password.trim()) found.password = 'The password can’t be only spaces.';
    return found;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setClientErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ ...values, username: values.username.trim().toLowerCase(), display_name: values.display_name.trim() });
  };

  const errorOf = (field: Exclude<Field, 'must_change_password'>) => clientErrors[field] ?? apiFields[field];
  const set = (field: Exclude<Field, 'must_change_password'>) => (e: { target: { value: string } }) => setValues({ ...values, [field]: e.target.value });

  return (
    <PageShell title="Add a family member" description="They join your family and can sign in right away.">
      <Section title="New member">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
          <FormField label="Display name" description="The name shown in the app." error={errorOf('display_name')} invalid={Boolean(errorOf('display_name'))}>
            <Input name="display_name" autoComplete="off" maxLength={MAX_NAME} value={values.display_name} onChange={set('display_name')} />
          </FormField>
          <FormField
            label="Username"
            description="3–32 lowercase letters, digits, “.”, “_” or “-”. Used to sign in."
            error={errorOf('username')}
            invalid={Boolean(errorOf('username'))}
          >
            <Input name="username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={32} value={values.username} onChange={set('username')} />
          </FormField>
          <FormField id={passwordId} label="Password" description={`${MIN_PASSWORD}–${MAX_PASSWORD} characters. Share it with them privately.`} error={errorOf('password')} invalid={Boolean(errorOf('password'))}>
            <Input name="password" type="password" autoComplete="new-password" maxLength={MAX_PASSWORD} value={values.password} onChange={set('password')} />
          </FormField>
          <PasswordStrength value={values.password} minLength={MIN_PASSWORD} controls={passwordId} showText />
          <Checkbox
            name="must_change_password"
            label="Ask them to choose their own password"
            description="At their first sign-in they replace the password you chose, so only they know it."
            checked={values.must_change_password}
            onChange={(e) => setValues({ ...values, must_change_password: e.target.checked })}
          />
          <FormField label="Role" description={roleDescriptions[values.role]} error={errorOf('role')} invalid={Boolean(errorOf('role'))}>
            <Select name="role" value={values.role} onChange={set('role')}>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </Select>
          </FormField>
          <div>
            <Button type="submit" label={submitting ? 'Adding member…' : 'Add member'} disabled={submitting} />
          </div>
        </form>
      </Section>
    </PageShell>
  );
};
