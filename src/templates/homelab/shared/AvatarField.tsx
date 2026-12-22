import { useRef, useState, type ChangeEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Avatar } from '../../../components/Avatar/Avatar';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Input } from '../../../components/Input/Input';
import type { ApiProblem } from '../apiTypes';
import { alertVariantOf } from './problems';

/** Changing a profile picture: `PUT`/`DELETE /users/me/avatar`, or `/users/{id}/avatar` for ADMINs. */
export interface AvatarActions {
  /** Called with the chosen picture once it passes the checks (type and size); upload it as the `file` form field */
  onUpload: (file: File) => void;
  /** Remove the picture */
  onRemove: () => void;
  /** An upload is in flight */
  uploading?: boolean;
  /** A removal is in flight */
  removing?: boolean;
  /** The API's error for the last attempt (413, 415 `UNSUPPORTED_FILE_TYPE` / `INVALID_IMAGE`, 503…) */
  error?: ApiProblem;
  /** Largest picture accepted, in bytes; match the API's `MAX_UPLOAD_BYTES`. Default 25 MiB */
  maxBytes?: number;
}

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DEFAULT_MAX = 25 * 1024 * 1024;

const messages: Record<string, string> = {
  CONTENT_TOO_LARGE: 'That picture is too big. Choose a smaller one.',
  UNSUPPORTED_FILE_TYPE: 'That file isn’t a JPEG, PNG, WebP or GIF picture.',
  INVALID_IMAGE: 'That picture is damaged or can’t be read. Try another one.',
  SERVICE_UNAVAILABLE: 'Pictures can’t be saved right now. Try again in a moment.',
  FORBIDDEN: 'Only a family admin can change other members’ pictures.',
  NOT_FOUND: 'This member doesn’t exist or isn’t in your family.'
};

const megabytes = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

/** The profile picture with "choose a new one" and "remove" (internal). */
export const AvatarField = ({ name, fileId, avatarUrl, actions }: { name: string; fileId: string | null; avatarUrl?: (fileId: string) => string; actions: AvatarActions }) => {
  const { onUpload, onRemove, uploading = false, removing = false, error, maxBytes = DEFAULT_MAX } = actions;
  const [clientError, setClientError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = uploading || removing;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    let problem: string | undefined;
    if (!ACCEPT.includes(file.type)) problem = messages.UNSUPPORTED_FILE_TYPE;
    else if (file.size > maxBytes) problem = `That picture is too big. The limit is ${megabytes(maxBytes)}.`;
    setClientError(problem);
    // Clear the input so choosing the same file again fires another change.
    if (inputRef.current) inputRef.current.value = '';
    if (!problem) onUpload(file);
  };

  const apiMessage = error ? (messages[error.code] ?? error.detail ?? 'Something went wrong. Please try again.') : undefined;

  return (
    <div className="grid gap-4">
      {apiMessage && !clientError && <Alert variant={alertVariantOf(error)} message={apiMessage} />}
      <div className="flex flex-wrap items-center gap-6">
        <Avatar name={name} src={fileId && avatarUrl ? avatarUrl(fileId) : undefined} size="xlarge" />
        <div className="grid min-w-0 flex-1 gap-3">
          <FormField label="New picture" description="JPEG, PNG, WebP or GIF. It’s cropped to a square and shown to the family." error={clientError} invalid={Boolean(clientError)}>
            <Input ref={inputRef} name="file" type="file" accept={ACCEPT.join(',')} disabled={busy} onChange={handleChange} />
          </FormField>
          {uploading && (
            <p className="text-fg-3" role="status">
              Uploading picture…
            </p>
          )}
          {fileId && (
            <div>
              <Button label={removing ? 'Removing picture…' : 'Remove picture'} variant="danger" appearance="outline" size="small" disabled={busy} onClick={onRemove} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
