import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import type { ApiProblem } from '../apiTypes';
import { alertMessageOf, alertVariantOf, fieldErrorsOf } from '../shared/problems';
import { CenteredCard } from '../shared/layout';

/** What the user typed: the body of `POST /sessions`. */
export interface SignInValues {
  username: string;
  password: string;
}

export interface SignInPageProps {
  /** Called with the credentials when the form is submitted and both fields are filled */
  onSubmit: (values: SignInValues) => void;
  /** The request is in flight: the button is disabled and says "Signing in…" */
  submitting?: boolean;
  /** The API's error for the last attempt (401, 422, 429, 503…) */
  error?: ApiProblem;
  /** Heading of the card */
  title?: string;
  /** Text under the heading, e.g. the app's name */
  description?: ReactNode;
}

const messages: Record<string, string> = {
  INVALID_CREDENTIALS: 'Wrong username or password.',
  TOO_MANY_REQUESTS: 'Too many sign-in attempts.',
  SERVICE_UNAVAILABLE: 'Signing in is unavailable right now. Try again in a moment.'
};

/** Sign-in screen for `POST /sessions`: username and password, with the API's error states. */
export const SignInPage = ({ onSubmit, submitting = false, error, title = 'Sign in', description = 'Use the username and password a family admin gave you.' }: SignInPageProps) => {
  const [values, setValues] = useState<SignInValues>({ username: '', password: '' });
  const [missing, setMissing] = useState<Partial<Record<keyof SignInValues, boolean>>>({});

  const apiFields = fieldErrorsOf(error);
  const alert = alertMessageOf(error, messages, ['username', 'password']);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = { username: !values.username.trim(), password: !values.password };
    setMissing(next);
    if (next.username || next.password) return;
    onSubmit(values);
  };

  const fieldError = (name: keyof SignInValues, label: string) => (missing[name] ? `Enter your ${label}.` : apiFields[name]);

  return (
    <CenteredCard title={title} description={description}>
      <form noValidate onSubmit={handleSubmit} className="grid gap-4">
        {alert && <Alert variant={alertVariantOf(error)} message={alert} />}
        <FormField label="Username" error={fieldError('username', 'username')} invalid={Boolean(fieldError('username', 'username'))}>
          <Input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={values.username}
            onChange={(e) => setValues({ ...values, username: e.target.value })}
          />
        </FormField>
        <FormField label="Password" error={fieldError('password', 'password')} invalid={Boolean(fieldError('password', 'password'))}>
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
          />
        </FormField>
        <Button type="submit" label={submitting ? 'Signing in…' : 'Sign in'} disabled={submitting} fullWidth />
      </form>
    </CenteredCard>
  );
};
