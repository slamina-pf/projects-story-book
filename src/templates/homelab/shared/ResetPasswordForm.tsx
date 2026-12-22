import { useId, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import { PasswordStrength } from '../../../components/PasswordStrength/PasswordStrength';
import type { ApiProblem, ResetPasswordValues } from '../apiTypes';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from './problems';

/** Resetting a member's password: `POST /users/{id}:reset-password` (ADMINs). */
export interface ResetPasswordActions {
  /** Called with the temporary password once it passes the checks (8+ characters, confirmation matches) */
  onSubmit: (values: ResetPasswordValues) => void;
  /** The request is in flight */
  submitting?: boolean;
  /** The API's error for the last attempt (409 `CANNOT_CHANGE_SELF`, 422…) */
  error?: ApiProblem;
  /** The password was reset: shows a confirmation instead of the form */
  success?: boolean;
}

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;

const messages: Record<string, string> = {
  CANNOT_CHANGE_SELF: 'To change your own password, use “Change password” on your profile.',
  FORBIDDEN: 'Only a family admin can reset passwords.',
  NOT_FOUND: 'This member doesn’t exist or isn’t in your family.'
};

/** Temporary-password form for a member (internal to `MemberDetailPage`). */
export const ResetPasswordForm = ({ name, actions }: { name: string; actions: ResetPasswordActions }) => {
  const { onSubmit, submitting = false, error, success = false } = actions;
  const newId = `reset-password-${useId()}`;
  const [values, setValues] = useState({ new_password: '', confirm: '' });
  const [clientErrors, setClientErrors] = useState<{ new_password?: string; confirm?: string }>({});

  if (success) {
    return <Alert variant="success" heading="Password reset" message={`${name} was signed out everywhere. Share the temporary password privately; they must choose their own at next sign-in.`} />;
  }

  const apiFields = fieldErrorsOf(error);
  const alert = alertMessageOf(error, messages, ['new_password']);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: typeof clientErrors = {};
    if (values.new_password.length < MIN_LENGTH) found.new_password = `Use at least ${MIN_LENGTH} characters.`;
    else if (!values.new_password.trim()) found.new_password = 'The password can’t be only spaces.';
    if (values.confirm !== values.new_password) found.confirm = 'The passwords don’t match.';
    setClientErrors(found);
    if (Object.keys(found).length === 0) onSubmit({ new_password: values.new_password });
  };

  const errorOf = (field: 'new_password' | 'confirm') => clientErrors[field] ?? apiFields[field];
  const set = (field: 'new_password' | 'confirm') => (e: { target: { value: string } }) => setValues({ ...values, [field]: e.target.value });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
      <FormField id={newId} label="Temporary password" description={`${MIN_LENGTH}–${MAX_LENGTH} characters.`} error={errorOf('new_password')} invalid={Boolean(errorOf('new_password'))}>
        <Input name="new_password" type="password" autoComplete="new-password" maxLength={MAX_LENGTH} value={values.new_password} onChange={set('new_password')} />
      </FormField>
      <PasswordStrength value={values.new_password} minLength={MIN_LENGTH} controls={newId} showText />
      <FormField label="Confirm temporary password" error={errorOf('confirm')} invalid={Boolean(errorOf('confirm'))}>
        <Input name="confirm" type="password" autoComplete="new-password" maxLength={MAX_LENGTH} value={values.confirm} onChange={set('confirm')} />
      </FormField>
      <div>
        <Button type="submit" variant="danger" label={submitting ? 'Resetting password…' : 'Reset password'} disabled={submitting} />
      </div>
    </form>
  );
};
