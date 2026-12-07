// Setup for the `unit` Vitest project (component tests in src/components/**/<Name>.test.tsx).
// Load the library's Tailwind styles so visibility/layout assertions match what Storybook renders.
import '../styles/tailwind.css';
// Pulls in vitest-browser-react's type augmentations (e.g. page.render).
import 'vitest-browser-react';
