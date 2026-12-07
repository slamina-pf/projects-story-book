import { Fragment, useRef, useState, type ChangeEvent, type MouseEvent } from 'react';
import { joinClasses, type ControlSize } from '../FormField/controlStyles';
import { useControl } from '../FormField/formContext';

export interface OtpInputProps {
  /** Number of characters (slots) */
  length?: number;
  /** Controlled value */
  value?: string;
  /** Initial value when uncontrolled */
  defaultValue?: string;
  /** Called with the new value on every change (invalid characters already removed) */
  onChange?: (value: string) => void;
  /** Called once the code is complete */
  onComplete?: (value: string) => void;
  /** Allowed characters */
  type?: 'numeric' | 'alphanumeric' | 'alpha';
  /** Split the slots into groups, e.g. [3, 3] → "123 · 456" */
  groups?: number[];
  /** Character shown between groups */
  separator?: string;
  /** Hide the characters (shown as dots) */
  mask?: boolean;
  /** Join the slots into one control */
  connected?: boolean;
  /** Slot size */
  size?: ControlSize;
  /** Disabled state */
  disabled?: boolean;
  /** Invalid state; usually set through FormField */
  invalid?: boolean;
  /** Id of the input (set by FormField when inside one) */
  id?: string;
  /** Form field name */
  name?: string;
  /** Accessible name when there is no visible label (e.g. "Verification code") */
  'aria-label'?: string;
  /** Focus on mount */
  autoFocus?: boolean;
}

const allowed: Record<NonNullable<OtpInputProps['type']>, RegExp> = {
  numeric: /[0-9]/,
  alphanumeric: /[a-zA-Z0-9]/,
  alpha: /[a-zA-Z]/
};

/*
 * Bootstrap 6 .otp (scss/forms/_otp-input.scss): one real <input> (so one-time-code autofill and paste
 * work) laid transparently over visual slots. There is no `maxlength`: the browser would cut a pasted
 * "123-456" to "123-45" before the dash is removed, so the length is enforced after filtering. Slot: 2.75rem square, medium weight, tabular numbers,
 * control border + inset shadow, radius .5rem, gap .5rem; the active slot gets the focus ring.
 * Bootstrap's `.otp-lg` equals the default; here `large` is 3.25rem / text-lg so the three sizes differ.
 */
const sizeClasses: Record<ControlSize, string> = {
  small: '[--otp-size:2rem] text-sm',
  medium: '[--otp-size:2.75rem] text-md',
  large: '[--otp-size:3.25rem] text-lg'
};

const slotBaseClasses =
  'relative flex size-(--otp-size) items-center justify-center border border-border bg-background font-medium leading-none tabular-nums text-foreground shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] transition-[border-color,box-shadow] duration-150 dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.26)]';

export const OtpInput = ({
  length = 6,
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  type = 'numeric',
  groups,
  separator = '·',
  mask = false,
  connected = false,
  size: sizeProp,
  disabled = false,
  invalid: invalidProp,
  id: idProp,
  name,
  'aria-label': ariaLabel,
  autoFocus
}: OtpInputProps) => {
  const { id, size, invalid, describedBy } = useControl({ id: idProp, size: sizeProp, invalid: invalidProp });
  const sanitize = (text: string) => [...text].filter((char) => allowed[type].test(char)).join('').slice(0, length);
  const [internal, setInternal] = useState(() => sanitize(defaultValue));
  const value = valueProp !== undefined ? sanitize(valueProp) : internal;
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<[number, number]>([0, 0]);
  const inputRef = useRef<HTMLInputElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);

  const syncSelection = () => {
    const input = inputRef.current;
    if (input) setSelection([input.selectionStart ?? 0, input.selectionEnd ?? 0]);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = sanitize(event.target.value);
    if (valueProp === undefined) setInternal(next);
    onChange?.(next);
    if (next.length === length && next !== value) onComplete?.(next);
    requestAnimationFrame(syncSelection);
  };

  // Clicking a slot puts the caret there; on a filled slot the character is selected so typing replaces it.
  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    const slots = [...(slotsRef.current?.querySelectorAll('[data-slot]') ?? [])];
    const index = slots.findIndex((slot) => {
      const rect = slot.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right;
    });
    const input = inputRef.current;
    if (!input || index < 0) return;
    if (index < value.length) input.setSelectionRange(index, index + 1);
    else input.setSelectionRange(value.length, value.length);
    syncSelection();
  };

  const [start, end] = selection;
  const activeIndex = focused ? Math.min(start, length - 1) : -1;
  const groupSizes = groups?.length ? groups : [length];
  const groupStarts = groupSizes.map((_, i) => groupSizes.slice(0, i).reduce((sum, n) => sum + n, 0));

  return (
    <div className={joinClasses('relative inline-flex max-w-full font-sans', sizeClasses[size])}>
      <input
        ref={inputRef}
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        onClick={handleClick}
        onSelect={syncSelection}
        onKeyUp={syncSelection}
        onFocus={() => {
          setFocused(true);
          requestAnimationFrame(syncSelection);
        }}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="one-time-code"
        inputMode={type === 'numeric' ? 'numeric' : 'text'}
        pattern={type === 'numeric' ? `[0-9]{${length}}` : undefined}
        spellCheck={false}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className="absolute inset-0 z-[2] size-full cursor-text border-0 bg-transparent p-0 text-[max(1rem,1em)] text-transparent caret-transparent outline-0 selection:bg-transparent disabled:cursor-not-allowed"
      />
      <div ref={slotsRef} aria-hidden="true" className={joinClasses('pointer-events-none inline-flex', connected ? 'gap-0' : 'gap-2')}>
        {groupSizes.map((groupSize, groupIndex) => (
          <Fragment key={groupIndex}>
            {groupIndex > 0 && <span className="flex items-center px-2 text-fg-4">{separator}</span>}
            {Array.from({ length: groupSize }, (_, i) => {
              const index = groupStarts[groupIndex] + i;
              const char = value[index];
              const isActive = index === activeIndex;
              const isSelected = focused && end - start > 1 && index >= start && index < end;
              const first = i === 0;
              const last = i === groupSize - 1;
              return (
                <span
                  key={index}
                  data-slot={index}
                  data-active={isActive ? '' : undefined}
                  className={joinClasses(
                    slotBaseClasses,
                    connected ? joinClasses('rounded-none', first && 'rounded-s-lg', last && 'rounded-e-lg', !first && '-ms-px') : 'rounded-lg',
                    disabled && 'bg-surface-2 text-fg-3',
                    invalid && 'border-danger-border',
                    isSelected && 'border-primary-border bg-primary-bg-subtle',
                    isActive && 'z-[1] outline-2 -outline-offset-1',
                    isActive && (invalid ? 'outline-danger-fg' : 'outline-primary-fg'),
                    isActive && !char && "after:h-1/2 after:w-px after:bg-foreground after:content-[''] motion-safe:after:animate-pulse"
                  )}
                >
                  {char ? (mask ? '•' : char) : null}
                </span>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
};
