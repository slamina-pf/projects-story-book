import { joinClasses } from '../FormField/controlStyles';
import { scorePassword, type PasswordStrengthLevel } from './scorePassword';

export interface PasswordStrengthProps {
  /** The password to rate (usually the value of a password Input) */
  value: string;
  /** Four segments, or one continuous bar */
  display?: 'segmented' | 'bar';
  /** Show the strength as text under the meter */
  showText?: boolean;
  /** Minimum length that counts toward the score */
  minLength?: number;
  /** Text for each level (for translation) */
  messages?: Record<PasswordStrengthLevel, string>;
  /** Id of the password input, so screen readers associate the meter with it */
  controls?: string;
}

const levels: PasswordStrengthLevel[] = ['weak', 'fair', 'good', 'strong'];

const defaultMessages: Record<PasswordStrengthLevel, string> = { weak: 'Weak', fair: 'Fair', good: 'Good', strong: 'Strong' };

/*
 * Bootstrap 6 .strength (scss/forms/_strength.scss): .375rem high pill segments (gap .25rem, bg-2),
 * active segments colored by level (weak danger, fair warning, good info, strong success);
 * text font-size xs in the level's fg-emphasis color. Bar widths: 25 / 50 / 75 / 100%.
 */
const fillClasses: Record<PasswordStrengthLevel, string> = {
  weak: 'bg-danger-bg',
  fair: 'bg-warning-bg',
  good: 'bg-info-bg',
  strong: 'bg-success-bg'
};

const textClasses: Record<PasswordStrengthLevel, string> = {
  weak: 'text-danger-fg-emphasis',
  fair: 'text-warning-fg-emphasis',
  good: 'text-info-fg-emphasis',
  strong: 'text-success-fg-emphasis'
};

const barWidthClasses: Record<PasswordStrengthLevel, string> = {
  weak: 'w-1/4',
  fair: 'w-1/2',
  good: 'w-3/4',
  strong: 'w-full'
};

export const PasswordStrength = ({ value, display = 'segmented', showText = false, minLength = 8, messages = defaultMessages, controls }: PasswordStrengthProps) => {
  const { score, strength } = scorePassword(value, minLength);
  const activeCount = strength ? levels.indexOf(strength) + 1 : 0;

  return (
    <div className="mt-1 font-sans">
      <div
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={8}
        aria-valuenow={score}
        aria-valuetext={strength ? messages[strength] : 'None'}
        aria-controls={controls}
        data-strength={strength ?? undefined}
      >
        {display === 'segmented' ? (
          <div className="flex w-full gap-1">
            {levels.map((level, index) => (
              <span
                key={level}
                data-active={index < activeCount ? '' : undefined}
                className={joinClasses(
                  'h-1.5 flex-1 rounded-full transition-[background-color] duration-200',
                  index < activeCount && strength ? fillClasses[strength] : 'bg-surface-2'
                )}
              />
            ))}
          </div>
        ) : (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
            {strength && <div data-bar="" className={joinClasses('h-full rounded-full transition-[width] duration-300', fillClasses[strength], barWidthClasses[strength])} />}
          </div>
        )}
      </div>
      {showText && (
        <span aria-live="polite" className={joinClasses('mt-1 block text-xs', strength ? textClasses[strength] : 'text-fg-3')}>
          {strength ? messages[strength] : ''}
        </span>
      )}
    </div>
  );
};
