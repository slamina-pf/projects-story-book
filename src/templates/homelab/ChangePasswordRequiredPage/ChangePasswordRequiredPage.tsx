import { Button } from '../../../components/Button/Button';
import { ChangePasswordForm, type ChangePasswordProps } from '../ProfilePage/ChangePasswordForm';
import { CenteredCard } from '../shared/layout';

export interface ChangePasswordRequiredPageProps {
  /** The signed-in user's name, for the greeting */
  displayName?: string;
  /** The change-password form: `POST /users/me:change-password` with the temporary password as `current_password` */
  changePassword: ChangePasswordProps;
  /** Where "Continue" goes once the password is changed (e.g. `/`); no button without it */
  continueHref?: string;
  /** Sign out instead: `DELETE /sessions/current` */
  onSignOut: () => void;
  /** Signing out is in flight */
  signingOut?: boolean;
}

/**
 * Shown while `must_change_password` is set (every other request answers 403
 * `PASSWORD_CHANGE_REQUIRED`): the member replaces the temporary password an admin gave them.
 */
export const ChangePasswordRequiredPage = ({ displayName, changePassword, continueHref, onSignOut, signingOut = false }: ChangePasswordRequiredPageProps) => (
  <CenteredCard
    title="Choose a new password"
    description={`${displayName ? `Hi ${displayName}. ` : ''}You signed in with a temporary password. Choose your own to continue; only you will know it.`}
  >
    <ChangePasswordForm {...changePassword} currentLabel="Temporary password" successMessage="Your new password is set. Use it from now on." />
    <div className="flex flex-wrap items-center justify-between gap-2">
      {changePassword.success && continueHref ? <Button label="Continue" href={continueHref} /> : <span />}
      <Button label={signingOut ? 'Signing out…' : 'Sign out'} appearance="text" variant="secondary" disabled={signingOut} onClick={onSignOut} />
    </div>
  </CenteredCard>
);
