/** localStorage key holding the chosen theme (`'light'` or `'dark'`). */
export const THEME_STORAGE_KEY = 'psb:theme';

/**
 * Inline script for server-rendered apps: put it in `<head>` so the `dark` class is on `<html>`
 * before the first paint (no light flash), e.g. in Next.js
 * `<script dangerouslySetInnerHTML={{ __html: themeScript }} />` and
 * `<html suppressHydrationWarning>`. Same rule as `ThemeProvider`: the stored theme, else the
 * system preference.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark')t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}})();`;
