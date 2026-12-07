import { createContext } from 'react';
import type { ButtonSize } from '../variantStyles';

/** Provided by ButtonGroup: one size for every button in the group. */
export const ButtonGroupContext = createContext<{ size?: ButtonSize } | null>(null);
