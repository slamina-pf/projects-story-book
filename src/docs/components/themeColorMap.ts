import type { ColorName } from '../../tokens/colors';

// How the library's variants map onto the Bootstrap palette. Keep in sync with the
// variantClasses tables in Button.tsx, Alert.tsx and Badge.tsx.

export interface ThemeColor {
  variant: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  color: ColorName;
  /** Solid fill used by Button: background shade and text color */
  solid: string;
  purpose: string;
}

export const themeColors: ThemeColor[] = [
  { variant: 'primary', color: 'blue', solid: 'bg-blue-600 · text-white', purpose: 'Main actions' },
  { variant: 'secondary', color: 'gray', solid: 'bg-gray-100 · text-gray-900 (dark: gray-600 · white)', purpose: 'Less prominent actions' },
  { variant: 'success', color: 'green', solid: 'bg-green-700 · text-white', purpose: 'Positive actions and states' },
  { variant: 'danger', color: 'red', solid: 'bg-red-600 · text-white', purpose: 'Destructive actions and errors' },
  { variant: 'warning', color: 'yellow', solid: 'bg-yellow-500 · text-gray-900', purpose: 'Cautionary messages' },
  { variant: 'info', color: 'cyan', solid: 'bg-cyan-500 · text-gray-900', purpose: 'Informational messages' }
];
