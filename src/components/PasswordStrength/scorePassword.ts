/**
 * Bootstrap 6 password strength scoring (js `strength` plugin): 8 criteria worth 1 point each,
 * thresholds [2, 4, 6] → weak (0–2), fair (3–4), good (5–6), strong (7–8).
 */
export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordScore {
  /** 0–8 */
  score: number;
  /** null for an empty password */
  strength: PasswordStrengthLevel | null;
}

export const passwordCriteria = (password: string, minLength = 8) => {
  const specials = password.match(/[^A-Za-z0-9]/g)?.length ?? 0;
  return {
    minLength: password.length >= minLength,
    extraLength: password.length >= minLength + 4,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    numbers: /[0-9]/.test(password),
    special: specials >= 1,
    multipleSpecial: specials >= 2,
    longPassword: password.length >= 16
  };
};

export const scorePassword = (password: string, minLength = 8): PasswordScore => {
  if (!password) return { score: 0, strength: null };
  const score = Object.values(passwordCriteria(password, minLength)).filter(Boolean).length;
  const strength: PasswordStrengthLevel = score <= 2 ? 'weak' : score <= 4 ? 'fair' : score <= 6 ? 'good' : 'strong';
  return { score, strength };
};
