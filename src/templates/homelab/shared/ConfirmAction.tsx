import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonProps } from '../../../components/Button/Button';

/**
 * A button that asks before acting: the first click shows `message` with "confirm" and
 * "Cancel" in its place (internal; for deactivating, signing out everywhere…).
 */
export const ConfirmAction = ({
  label,
  confirmLabel,
  pendingLabel,
  message,
  onConfirm,
  pending = false,
  variant = 'danger'
}: {
  label: string;
  confirmLabel: string;
  pendingLabel: string;
  message: string;
  onConfirm: () => void;
  pending?: boolean;
  variant?: ButtonProps['variant'];
}) => {
  const [asking, setAsking] = useState(false);
  const groupRef = useRef<HTMLDivElement>(null);

  // The button that was clicked is gone: move focus to the question so keyboard and
  // screen-reader users land on it.
  useEffect(() => {
    if (asking) groupRef.current?.focus();
  }, [asking]);

  if (pending) return <Button label={pendingLabel} variant={variant} appearance="outline" disabled />;
  if (!asking) return <Button label={label} variant={variant} appearance="outline" onClick={() => setAsking(true)} />;
  return (
    <div ref={groupRef} tabIndex={-1} role="group" aria-label={label} className="grid gap-3 outline-none">
      <p>{message}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          label={confirmLabel}
          variant={variant}
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
        />
        <Button label="Cancel" variant="secondary" appearance="outline" onClick={() => setAsking(false)} />
      </div>
    </div>
  );
};
