/// <reference types="node" />

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const themesCss = readFileSync(resolve(process.cwd(), 'src/theme/themes.css'), 'utf8');

describe('single-theme CSS contract', () => {
  it('keeps the approved root palette and interaction tokens', () => {
    expect(themesCss).toMatch(
      /:root \{[\s\S]*?--bg: #FFF4B3;[\s\S]*?--bg-alt: #F3EEDC;[\s\S]*?--ink: #171A16;[\s\S]*?--accent: #E7DD53;[\s\S]*?--selected: #B9D7C7;[\s\S]*?--warn: #9B4B36;[\s\S]*?--card-radius: 4px;[\s\S]*?--stamp-content: '✓';[\s\S]*?\}/,
    );
  });

  it('keeps buttons and option labels at least 44px in both dimensions', () => {
    expect(themesCss).toMatch(
      /button, label\.option \{ min-width: 44px; min-height: 44px; \}/,
    );
  });

  it('keeps a visible keyboard focus outline with separation', () => {
    expect(themesCss).toMatch(
      /:focus-visible \{ outline: 3px solid var\(--warn\); outline-offset: 2px; \}/,
    );
  });

  it('marks selected options with color, a thicker border, and a stamped glyph', () => {
    expect(themesCss).toMatch(
      /label\.option:has\(input:checked\) \{ background: var\(--selected\); border-width: 4px; \}/,
    );
    expect(themesCss).toMatch(
      /label\.option:has\(input:checked\)::after \{ content: var\(--stamp-content\);[\s\S]*?color: var\(--warn\);[\s\S]*?font-weight: bold;[\s\S]*?float: right; \}/,
    );
  });

  it('disables animation and limits transitions when reduced motion is requested', () => {
    expect(themesCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\* \{ animation: none !important; transition: opacity 0\.15s !important; \}[\s\S]*?\}/,
    );
  });
});
