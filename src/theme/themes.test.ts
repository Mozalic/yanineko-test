/// <reference types="node" />

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const themesCss = readFileSync(resolve(process.cwd(), 'src/theme/themes.css'), 'utf8');
const indexCss = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');

function extractCssBlock(source: string, atRule: string) {
  const atRuleStart = source.indexOf(atRule);
  const openingBrace = source.indexOf('{', atRuleStart);

  if (atRuleStart === -1 || openingBrace === -1) return undefined;

  let depth = 0;
  for (let index = openingBrace; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    if (source[index] === '}') depth -= 1;
    if (depth === 0) return source.slice(openingBrace + 1, index);
  }

  return undefined;
}

describe('single-theme CSS contract', () => {
  it('keeps only the approved dirty-olive and roasted-brown semantic tokens', () => {
    expect(themesCss).toMatch(
      /:root \{[\s\S]*?--wall: #74745e;[\s\S]*?--wall-shadow: #4c4f3d;[\s\S]*?--wall-highlight: #9b987d;[\s\S]*?--wood: #49372c;[\s\S]*?--paper: #e8dfc8;[\s\S]*?--ink: #171a16;[\s\S]*?--accent: #6f452f;[\s\S]*?--accent-ink: #fff2de;[\s\S]*?--selected: #b0a589;[\s\S]*?--warn: #49372c;[\s\S]*?--card-radius: 2px;[\s\S]*?\}/,
    );
    expect(`${themesCss}\n${indexCss}`).not.toMatch(/#e7dd53|#fff4b3/i);
  });

  it('keeps every interactive control at least 44px tall', () => {
    expect(themesCss).toMatch(/button,[\s\S]*?label\.option,[\s\S]*?summary[\s\S]*?min-height: 44px;/);
  });

  it('applies the two-layer focus ring after every action shadow rule', () => {
    const actionRulesStart = indexCss.indexOf("[data-action='primary']");
    const focusRuleStart = indexCss.indexOf(':focus-visible,');

    expect(actionRulesStart).toBeGreaterThanOrEqual(0);
    expect(focusRuleStart).toBeGreaterThan(actionRulesStart);
    expect(themesCss).not.toMatch(/:focus-visible/);
    expect(indexCss.slice(focusRuleStart)).toMatch(
      /:focus-visible,[\s\S]*?label\.option:has\(input:focus-visible\)[\s\S]*?outline: 3px solid var\(--paper\);[\s\S]*?outline-offset: 2px;[\s\S]*?box-shadow: 0 0 0 5px var\(--ink\);/,
    );
  });

  it('marks selected options with color, a thicker border, and visible stamped text', () => {
    expect(themesCss).toMatch(
      /label\.option:has\(input:checked\)[\s\S]*?background: var\(--selected\);[\s\S]*?border-width: 4px;/,
    );
    expect(themesCss).toMatch(
      /\.selection-stamp[\s\S]*?color: var\(--ink\);[\s\S]*?font-weight: 900;/,
    );
  });

  it('disables animation and limits transitions when reduced motion is requested', () => {
    expect(themesCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\* \{ animation: none !important; transition: opacity 0\.15s !important; \}[\s\S]*?\}/,
    );
  });

  it('uses generated scene textures and responsive one-to-two-column page layouts', () => {
    expect(indexCss).toContain('background-color: var(--wall);');
    expect(indexCss).toContain('background-image: var(--wall-art-image, none);');
    expect(indexCss).not.toMatch(/wall-olive-apartment-v2\.webp/);
    expect(indexCss).toContain("url('/generated/ui/paper-crumple.webp')");
    expect(indexCss).toMatch(/\.home-scene,[\s\S]*?\.result-layout[\s\S]*?grid-template-columns: minmax\(0, 1fr\);/);
    expect(indexCss).toMatch(/@media \(min-width: 56rem\)[\s\S]*?\.home-scene[\s\S]*?grid-template-columns: minmax\(0, 1\.05fr\) minmax\(0, 0\.95fr\);/);
    expect(indexCss).toContain('overflow-x: clip;');
  });

  it('keeps selection stamps inline with option copy at the narrowest breakpoint', () => {
    expect(indexCss).toMatch(
      /label\.option \{[\s\S]*?grid-template-columns: 2\.3rem minmax\(0, 1fr\) auto;[\s\S]*?\}/,
    );
    expect(indexCss).toMatch(
      /\.selection-stamp \{[\s\S]*?white-space: nowrap;[\s\S]*?\}/,
    );

    const narrowScreenBlock = extractCssBlock(indexCss, '@media (max-width: 32rem)');
    expect(narrowScreenBlock).toBeDefined();
    expect(narrowScreenBlock).not.toMatch(/\.selection-stamp[\s\S]*?grid-column:\s*2;/);
  });

  it('extracts a complete media block after nested CSS rules', () => {
    const mediaBlock = extractCssBlock(
      `@media (max-width: 32rem) {
.page-shell {
  padding-inline: 0.75rem;
}
.selection-stamp {
  grid-column: 2;
}
}`,
      '@media (max-width: 32rem)',
    );

    expect(mediaBlock).toContain('.selection-stamp');
    expect(mediaBlock).toMatch(/grid-column:\s*2;/);
  });

  it('uses approved interactive and noninteractive semantic colors', () => {
    expect(indexCss).toMatch(
      /\[data-action='primary'\][\s\S]*?background: var\(--accent\)[\s\S]*?color: var\(--accent-ink\)/,
    );
    expect(indexCss).toMatch(
      /\[data-action='secondary'\][\s\S]*?background: var\(--selected\)[\s\S]*?color: var\(--ink\)/,
    );
    expect(indexCss).toMatch(
      /button\[data-action='secondary'\],[\s\S]*?\.page-actions > a\[data-action='secondary'\],[\s\S]*?\.result-actions > a\[data-action='secondary'\][\s\S]*?background: var\(--selected\);[\s\S]*?color: var\(--ink\);/,
    );
    for (const selector of [
      '.quiz-progress-ticket',
      '.option-mark',
      '.character-name',
      '.compare-ticket',
    ]) {
      expect(indexCss).toMatch(
        new RegExp(`${selector.replace('.', '[.]')} \\{[\\s\\S]*?background: var\\(--selected\\);[\\s\\S]*?color: var\\(--ink\\);`),
      );
    }
  });

  it('adds hover and pressed feedback only to enabled controls', () => {
    expect(indexCss).toMatch(
      /button:not\(:disabled\):hover,[\s\S]*?a\[data-action\]:hover[\s\S]*?filter: brightness\(/,
    );
    expect(indexCss).toMatch(
      /button:not\(:disabled\):active,[\s\S]*?a\[data-action\]:active[\s\S]*?transform: translate\(2px, 2px\);[\s\S]*?box-shadow: 2px 2px 0 var\(--ink\);/,
    );
    expect(indexCss).not.toMatch(/button:hover|button:active/);
  });

  it('preserves the outer focus ring while an enabled control is pressed', () => {
    expect(indexCss).toMatch(
      /button:not\(:disabled\):active:focus-visible,[\s\S]*?a\[data-action\]:active:focus-visible[\s\S]*?box-shadow: 2px 2px 0 var\(--ink\), 0 0 0 5px var\(--ink\);/,
    );
  });

  it('balances every result heading and can break long localized words without overflow', () => {
    expect(indexCss).toMatch(
      /\.result-dossier h1 \{[\s\S]*?text-wrap: balance;[\s\S]*?overflow-wrap: anywhere;[\s\S]*?\}/,
    );
  });
});
