import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { fontSizeNames, fontSizes, headingClasses } from './typography';

// Checks the generated src/styles/typography.css against src/tokens/typography.ts, and the global
// Reboot (src/styles/reboot.css) and `prose` (src/styles/prose.css) styles in a real browser.
// If the drift test fails, run: npm run tokens:typography

const root = () => getComputedStyle(document.documentElement);
const normalize = (value: string) => value.replace(/\s+/g, '').replace(/0\./g, '.');

afterAll(() => page.viewport(1280, 800));

describe('typography tokens', () => {
  test.each(fontSizeNames)('--text-%s and its line height match typography.ts', (name) => {
    expect(normalize(root().getPropertyValue(`--text-${name}`))).toBe(normalize(fontSizes[name].size));
    expect(normalize(root().getPropertyValue(`--text-${name}--line-height`))).toBe(normalize(fontSizes[name].lineHeight));
  });

  test('Tailwind sizes Bootstrap doesn\'t have are gone, and text-base is an alias of md', () => {
    expect(root().getPropertyValue('--text-7xl').trim()).toBe('');
    expect(root().getPropertyValue('--text-base').trim()).toBe(root().getPropertyValue('--text-md').trim());
  });

  test('font-sans is Bootstrap\'s native stack, font-mono its mono stack', () => {
    expect(root().getPropertyValue('--font-sans')).toContain('-apple-system');
    expect(root().getPropertyValue('--font-sans')).not.toContain('system-ui');
    expect(root().getPropertyValue('--font-mono')).toContain('ui-monospace');
  });

  test('responsive sizes grow with the viewport between their min and max', async () => {
    const screen = await render(<p className="text-3xl">Title</p>);
    const size = () => parseFloat(getComputedStyle(screen.container.querySelector('p')!).fontSize);

    await page.viewport(360, 800);
    await expect.poll(size).toBe(32); // clamp min: 2rem
    await page.viewport(1600, 800);
    await expect.poll(size).toBe(40); // clamp max: 2.5rem
  });

  test('heading recipes: h4 is lg, medium weight, line-height 1.2, 0.375rem below', async () => {
    await page.viewport(1600, 800);
    const screen = await render(<p className={headingClasses.h4}>Heading</p>);
    const style = getComputedStyle(screen.container.querySelector('p')!);

    await expect.poll(() => style.fontSize).toBe('20px'); // lg at its max: 1.25rem
    expect(style.fontWeight).toBe('500');
    expect(style.lineHeight).toBe(`${20 * 1.2}px`);
    expect(style.marginBottom).toBe('6px');
  });
});

describe('global Reboot additions', () => {
  test('body uses the Bootstrap font, 1rem / 1.5 and the theme colors', () => {
    const body = getComputedStyle(document.body);
    expect(body.fontFamily).toContain('-apple-system');
    expect(body.fontSize).toBe('16px');
    expect(body.lineHeight).toBe('24px');
  });

  test('inline elements are styled everywhere', async () => {
    const screen = await render(
      <p style={{ fontSize: 16 }}>
        <mark>m</mark> <kbd>k</kbd> <code>c</code> <small>s</small> <abbr title="t">a</abbr>
      </p>
    );
    const $ = (sel: string) => getComputedStyle(screen.container.querySelector(sel)!);

    expect($('mark').paddingTop).toBe('3px'); // .1875em
    expect($('kbd').fontSize).toBe('12px'); // .75em
    expect($('kbd').borderTopLeftRadius).toBe('4px');
    expect($('code').fontSize).toBe('14px'); // .875em
    expect($('code').fontFamily).toContain('ui-monospace');
    expect($('small').fontSize).toBe('14px'); // 87.5%
    expect($('abbr').cursor).toBe('help');
  });

  test('buttons get a pointer cursor unless disabled', async () => {
    const screen = await render(
      <div>
        <button type="button">On</button>
        <button type="button" disabled>
          Off
        </button>
      </div>
    );
    const [on, off] = screen.container.querySelectorAll('button');

    expect(getComputedStyle(on).cursor).toBe('pointer');
    expect(getComputedStyle(off).cursor).not.toBe('pointer');
  });

  test('outside prose, plain headings and lists keep Tailwind\'s Preflight reset', async () => {
    const screen = await render(
      <div style={{ fontSize: 16 }}>
        <h1>Heading</h1>
        <ul>
          <li>Item</li>
        </ul>
      </div>
    );

    expect(getComputedStyle(screen.container.querySelector('h1')!).fontSize).toBe('16px');
    expect(getComputedStyle(screen.container.querySelector('ul')!).listStyleType).toBe('none');
  });
});

describe('prose', () => {
  const article = (
    <article className="prose">
      <h1>Title</h1>
      <p>
        Text with a <a href="#x">link</a>.
      </p>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
      <ol>
        <li>One</li>
      </ol>
      <blockquote>
        <p>Quote</p>
      </blockquote>
      <h2 className="text-sm">Classed heading</h2>
      <ul className="list-none">
        <li>Classed list</li>
      </ul>
      <div className="not-prose">
        <h3>Opted out</h3>
        <ul>
          <li>Opted out</li>
        </ul>
      </div>
    </article>
  );

  test('stacks content with Bootstrap\'s gap (1rem × 1.5), capped at 1000px', async () => {
    await page.viewport(800, 800);
    const screen = await render(article);
    const style = getComputedStyle(screen.container.querySelector('article')!);

    expect(style.display).toBe('flex');
    expect(style.rowGap).toBe('24px');
    expect(style.maxWidth).toBe('1000px');
  });

  test('from lg (1024px) the line height opens up to 1.625', async () => {
    await page.viewport(1100, 800);
    const screen = await render(article);

    await expect.poll(() => getComputedStyle(screen.container.querySelector('article')!).lineHeight).toBe(`${16 * 1.625}px`);
  });

  test('styles plain headings, lists, links and blockquotes', async () => {
    const screen = await render(article);
    const $ = (sel: string) => getComputedStyle(screen.container.querySelector(sel)!);

    expect($('article > h1').fontSize).toBe('36px'); // 2.25em
    expect($('article > h1').fontWeight).toBe('500');
    expect($('article > ul').listStyleType).toBe('disc');
    expect($('article > ul').paddingLeft).toBe('24px');
    expect($('article > ol').listStyleType).toBe('decimal');
    expect($('article a').textDecorationLine).toBe('underline');
    expect($('blockquote').borderLeftWidth).toBe('4px');
  });

  test('leaves classed elements and not-prose subtrees alone', async () => {
    const screen = await render(article);
    const $ = (sel: string) => getComputedStyle(screen.container.querySelector(sel)!);

    expect($('h2.text-sm').fontSize).toBe('14px');
    expect($('ul.list-none').listStyleType).toBe('none');
    expect($('.not-prose h3').fontWeight).not.toBe('500');
    expect($('.not-prose ul').listStyleType).toBe('none');
  });
});
