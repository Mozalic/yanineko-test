/// <reference types="node" />

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const themesCss = readFileSync(resolve(process.cwd(), 'src/theme/themes.css'), 'utf8');
const indexCss = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');

describe('single-theme CSS contract', () => {
  it('keeps only the approved ashtray-scene palette as root color tokens', () => {
    expect(themesCss).toMatch(
      /:root \{[\s\S]*?--paper: #f3eedc;[\s\S]*?--ink: #171a16;[\s\S]*?--accent: #e7dd53;[\s\S]*?--selected: #b9d7c7;[\s\S]*?--warn: #9b4b36;[\s\S]*?\}/,
    );
    expect(themesCss).not.toContain('#FFF4B3');
  });

  it('keeps every interactive control at least 44px tall', () => {
    expect(themesCss).toMatch(/button,[\s\S]*?label\.option,[\s\S]*?summary[\s\S]*?min-height: 44px;/);
  });

  it('keeps a visible keyboard focus outline with separation', () => {
    expect(themesCss).toMatch(
      /:focus-visible \{ outline: 3px solid var\(--warn\); outline-offset: 2px; \}/,
    );
    expect(themesCss).toMatch(
      /label\.option:has\(input:focus-visible\)[\s\S]*?outline: 3px solid var\(--warn\);[\s\S]*?outline-offset: 2px;/,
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
    expect(indexCss).toContain("url('/generated/ui/wall-grime.webp')");
    expect(indexCss).toContain("url('/generated/ui/paper-crumple.webp')");
    expect(indexCss).toMatch(/\.home-scene,[\s\S]*?\.result-layout[\s\S]*?grid-template-columns: minmax\(0, 1fr\);/);
    expect(indexCss).toMatch(/@media \(min-width: 56rem\)[\s\S]*?\.home-scene[\s\S]*?grid-template-columns: minmax\(0, 1\.05fr\) minmax\(0, 0\.95fr\);/);
    expect(indexCss).toContain('overflow-x: clip;');
  });

  it('balances every result heading and can break long localized words without overflow', () => {
    expect(indexCss).toMatch(
      /\.result-dossier h1 \{[\s\S]*?text-wrap: balance;[\s\S]*?overflow-wrap: anywhere;[\s\S]*?\}/,
    );
  });
});
