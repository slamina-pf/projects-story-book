import { useId, useState, type ChangeEvent, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';
import { joinClasses, type ControlVariant } from '../FormField/controlStyles';
import { useControl } from '../FormField/formContext';

export interface RangeTick {
  /** Position of the tick, between `min` and `max` */
  value: number;
  /** Optional label under the tick */
  label?: ReactNode;
}

export interface RangeProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'className' | 'style' | 'list'> {
  /** Minimum value */
  min?: number;
  /** Maximum value */
  max?: number;
  /** Step between values */
  step?: number;
  /** Controlled value */
  value?: number;
  /** Initial value when uncontrolled (defaults to the middle) */
  defaultValue?: number;
  /** Called with the new numeric value and the change event */
  onChange?: (value: number, event: ChangeEvent<HTMLInputElement>) => void;
  /** Theme color of the fill and the thumb */
  variant?: ControlVariant;
  /** Show the current value in a bubble above the thumb (Bootstrap `data-bs-bubble`) */
  showValue?: boolean;
  /** Formats the value for the bubble and for screen readers (`aria-valuetext`) */
  formatValue?: (value: number) => string;
  /** Tick marks (Bootstrap: a linked <datalist>), with optional labels */
  ticks?: (number | RangeTick)[];
  /** Invalid state */
  invalid?: boolean;
}

/*
 * Bootstrap 6 .form-range (scss/forms/_form-range.scss), as Tailwind classes:
 * track .5rem high, pill, bg-3, inset shadow; filled up to the thumb with the theme color
 * (a gradient driven by --range-fill, 0–1); thumb 1rem circle in the theme color with a soft shadow;
 * input height = thumb + 2 × focus ring. Disabled: thumb fg-3, fill fg-4.
 * Bootstrap's JS plugin keeps --range-fill in sync; here React does.
 */
const inputClasses = [
  'block h-[calc(1rem+6px)] w-full cursor-pointer appearance-none bg-transparent p-0',
  // WebKit/Blink track + thumb
  '[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-surface-3',
  '[&::-webkit-slider-runnable-track]:shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]',
  '[&::-webkit-slider-runnable-track]:[background-image:linear-gradient(to_right,var(--range-fill-color)_calc(0.5rem+var(--range-fill,0)*(100%-1rem)),transparent_calc(0.5rem+var(--range-fill,0)*(100%-1rem)))]',
  '[&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-webkit-slider-thumb]:bg-(--range-fill-color) [&::-webkit-slider-thumb]:shadow-[0_1px_2px_rgb(0_0_0/0.075),0_2px_4px_rgb(0_0_0/0.075)]',
  '[&::-webkit-slider-thumb]:transition-[background-color,box-shadow] [&::-webkit-slider-thumb]:duration-150',
  // Firefox track + thumb
  '[&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-surface-3',
  '[&::-moz-range-track]:[background-image:linear-gradient(to_right,var(--range-fill-color)_calc(0.5rem+var(--range-fill,0)*(100%-1rem)),transparent_calc(0.5rem+var(--range-fill,0)*(100%-1rem)))]',
  '[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-(--range-fill-color)',
  // Focus ring on the thumb
  'focus-visible:outline-0 focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-1 focus-visible:[&::-webkit-slider-thumb]:outline-primary-fg',
  'focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-1 focus-visible:[&::-moz-range-thumb]:outline-primary-fg',
  // Disabled
  'disabled:pointer-events-none disabled:[--range-fill-color:var(--color-fg-4)] disabled:[&::-webkit-slider-thumb]:bg-fg-3 disabled:[&::-moz-range-thumb]:bg-fg-3',
  // Invalid
  'aria-invalid:[--range-fill-color:var(--color-danger)]'
].join(' ');

const variantClasses: Record<ControlVariant, string> = {
  primary: '[--range-fill-color:var(--color-primary)]',
  secondary: '[--range-fill-color:var(--color-fg-3)]',
  success: '[--range-fill-color:var(--color-success)]',
  danger: '[--range-fill-color:var(--color-danger)]',
  warning: '[--range-fill-color:var(--color-warning)]',
  info: '[--range-fill-color:var(--color-info)]'
};

/** Horizontal position of a value along the track, centered on the thumb. */
const positionAt = (fraction: number): CSSProperties => ({ insetInlineStart: `calc(0.5rem + ${fraction} * (100% - 1rem))` });

export const Range = ({
  min = 0,
  max = 100,
  step = 1,
  value: valueProp,
  defaultValue,
  onChange,
  variant = 'primary',
  showValue = false,
  formatValue = String,
  ticks,
  invalid: invalidProp,
  id: idProp,
  'aria-describedby': describedByProp,
  ...rest
}: RangeProps) => {
  const { id, invalid, describedBy } = useControl({ id: idProp, invalid: invalidProp, 'aria-describedby': describedByProp });
  const [internal, setInternal] = useState(defaultValue ?? min + (max - min) / 2);
  const value = valueProp ?? internal;
  const fraction = max === min ? 0 : (value - min) / (max - min);
  const listId = `range-ticks-${useId()}`;
  const tickList = (ticks ?? []).map((tick) => (typeof tick === 'number' ? { value: tick } : tick));

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value);
    if (valueProp === undefined) setInternal(next);
    onChange?.(next, event);
  };

  return (
    <div className={joinClasses('relative block w-full font-sans', variantClasses[variant], showValue && 'pt-9')} style={{ '--range-fill': fraction } as CSSProperties}>
      {showValue && (
        <output
          htmlFor={id}
          aria-hidden="true"
          className="absolute top-0 -translate-x-1/2 rounded-md bg-inverse-bg px-2 py-1 text-xs whitespace-nowrap text-inverse-contrast rtl:translate-x-1/2"
          style={positionAt(fraction)}
        >
          {formatValue(value)}
        </output>
      )}
      <input
        {...rest}
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        list={tickList.length ? listId : undefined}
        aria-valuetext={formatValue === String ? undefined : formatValue(value)}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={inputClasses}
      />
      {tickList.length > 0 && (
        <>
          <datalist id={listId}>
            {tickList.map((tick) => (
              <option key={tick.value} value={tick.value} />
            ))}
          </datalist>
          <div aria-hidden="true" className={joinClasses('relative', tickList.some((tick) => tick.label) ? 'h-8' : 'h-2')}>
            {tickList.map((tick) => (
              <span
                key={tick.value}
                data-tick={tick.value}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center rtl:translate-x-1/2"
                style={positionAt(max === min ? 0 : (tick.value - min) / (max - min))}
              >
                <span className="h-2 w-px bg-border" />
                {tick.label !== undefined && <span className="mt-0.5 text-sm whitespace-nowrap text-fg-2">{tick.label}</span>}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
