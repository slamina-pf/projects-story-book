import { useEffect, type ReactNode } from 'react'
import type { Preview } from '@storybook/react-vite'
import '../src/styles/tailwind.css'
import { ThemeProvider, useTheme, type Theme } from '../src/theme/ThemeProvider'

// Storybook-only glue: syncs the toolbar's global `theme` into the shared
// ThemeProvider so every story reflects it, no matter which one is open.
function GlobalThemeSync({ theme, children }: { theme: Theme; children: ReactNode }) {
  const { setTheme } = useTheme()
  useEffect(() => setTheme(theme), [theme, setTheme])
  return children
}

const preview: Preview = {
  initialGlobals: {
    theme: 'light'
  },
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', icon: 'sun', title: 'Light' },
          { value: 'dark', icon: 'moon', title: 'Dark' }
        ],
        dynamicTitle: true
      }
    }
  },
  decorators: [
    (Story, context) => (
      <ThemeProvider>
        <GlobalThemeSync theme={context.globals.theme}>
          <div className="min-h-screen bg-white p-6 transition-colors dark:bg-gray-900">
            <Story />
          </div>
        </GlobalThemeSync>
      </ThemeProvider>
    )
  ],
  parameters: {
    options: {
      storySort: {
        order: ['Customize', ['Color', 'Theme'], 'Layout', ['Breakpoints', 'Containers', 'Grid', 'Columns', 'Gutters'], 'Content', ['Reboot', 'Typography', 'Images', 'Tables', 'Prose'], 'Forms', ['Overview', 'Field', 'Form control', 'Checkbox', 'Radio', 'Switch', 'Range', 'Input group', 'Floating labels', 'Form adorn', 'OTP input', 'Password strength', 'Layout', 'Validation'], 'Components']
      }
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // Accessibility violations fail the story tests (locally and in CI).
      // A single story can opt out with parameters: { a11y: { test: 'todo' } }, with a comment saying why.
      test: 'error'
    }
  },
};

export default preview;