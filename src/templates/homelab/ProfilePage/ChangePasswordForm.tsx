import { useId, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { PasswordStrength } from '../../../components/PasswordStrength/PasswordStrength';
import type { ApiProblem } from '../apiTypes';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from '../shared/problems';

/** The body of `POST /users/me:change-password`. */
export interface ChangePasswordValues {
  current_password: string;
  new_password: string;
}

/** The change-password part of `ProfilePage`. */
export interface ChangePasswordProps {
  /** Called with both passwords once the form passes its checks (filled, 8+ characters, confirmation matches) */
  onSubmit: (values: ChangePasswordValues) => void;
  /** The request is in flight: the button is disabled */
  submitting?: boolean;
  /** The API's error for the last attempt (400 `WRONG_PASSWORD`, 422, 429, 503…) */
  error?: ApiProblem;
  /** The password was changed: shows a confirmation instead of the form */
  success?: boolean;
}

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;

const messages: Record<string, string> = {
  TOO_MANY_REQUESTS: 'Too many attempts.',
  SERVICE_UNAVAILABLE: 'Changing your password is unavailable right now. Try again in a moment.'
};

type Field = 'current_password' | 'new_password' | 'confirm';

/** Wording that differs on `ChangePasswordRequiredPage` (internal). */
interface ChangePasswordWording {
  currentLabel?: string;
  successMessage?: string;
}

/** Change-password form for `POST /users/me:change-password` (internal to `ProfilePage` and `ChangePasswordRequiredPage`, not exported). */
export const ChangePasswordForm = ({
  onSubmit,
  submitting = false,
  error,
  success = false,
  currentLabel = 'Current password',
  successMessage = 'Your other devices were signed out. This one stays signed in.'
}: ChangePasswordProps & ChangePasswordWording) => {
  const newId = `new-password-${useId()}`;
  const [values, setValues] = useState({ current_password: '', new_password: '', confirm: '' });
  const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});

  if (success) {
    return <Alert variant="success" heading="Password changed" message={successMessage} />;
  }

  const apiFields = fieldErrorsOf(error);
  if (error?.code === 'WRONG_PASSWORD') apiFields.current_password = `That isn’t your ${currentLabel.toLowerCase()}.`;
  const alert = error?.code === 'WRONG_PASSWORD' ? null : alertMessageOf(error, messages, ['current_password', 'new_password']);

  const validate = (): Partial<Record<Field, string>> => {
    const found: Partial<Record<Field, string>> = {};
    if (!values.current_password) found.current_password = `Enter your ${currentLabel.toLowerCase()}.`;
    if (values.new_password.length < MIN_LENGTH) found.new_password = `Use at least ${MIN_LENGTH} characters.`;
    else if (!values.new_password.trim()) found.new_password = 'The password can’t be only spaces.';
    if (values.confirm !== values.new_password) found.confirm = 'The passwords don’t match.';
    return found;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setClientErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({ current_password: values.current_password, new_password: values.new_password });
  };

  const errorOf = (field: Field) => clientErrors[field] ?? apiFields[field];
  const set = (field: Field) => (e: { target: { value: string } }) => setValues({ ...values, [field]: e.target.value });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
      <FormField label={currentLabel} error={errorOf('current_password')} invalid={Boolean(errorOf('current_password'))}>
        <Input name="current_password" type="password" autoComplete="current-password" maxLength={MAX_LENGTH} value={values.current_password} onChange={set('current_password')} />
      </FormField>
      <FormField id={newId} label="New password" description={`${MIN_LENGTH}–${MAX_LENGTH} characters.`} error={errorOf('new_password')} invalid={Boolean(errorOf('new_password'))}>
        <Input name="new_password" type="password" autoComplete="new-password" maxLength={MAX_LENGTH} value={values.new_password} onChange={set('new_password')} />
      </FormField>
      <PasswordStrength value={values.new_password} minLength={MIN_LENGTH} controls={newId} showText />
      <FormField label="Confirm new password" error={errorOf('confirm')} invalid={Boolean(errorOf('confirm'))}>
        <Input name="confirm" type="password" autoComplete="new-password" maxLength={MAX_LENGTH} value={values.confirm} onChange={set('confirm')} />
      </FormField>
      <div>
        <Button type="submit" label={submitting ? 'Changing password…' : 'Change password'} disabled={submitting} />
      </div>
    </form>
  );
};
