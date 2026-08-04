/// <reference types="node" />

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeEach, describe, expect, it } from 'vitest';

import { useThemeStore } from './themeStore';

const STORAGE_KEY = 'yanineko.theme.v1';
const themesCss = readFileSync(resolve(process.cwd(), 'src/theme/themes.css'), 'utf8');
const INITIAL_ACTIONS = {
  setTheme: useThemeStore.getState().setTheme,
  unlockNotice: useThemeStore.getState().unlockNotice,
  hydrate: useThemeStore.getState().hydrate,
};

function observableState() {
  const { theme, noticeUnlocked } = useThemeStore.getState();
  return { theme, noticeUnlocked };
}

beforeEach(() => {
  localStorage.clear();
  useThemeStore.setState({
    theme: 'sticky',
    noticeUnlocked: false,
    ...INITIAL_ACTIONS,
  });
  delete document.documentElement.dataset.theme;
});

describe('themeStore', () => {
  it('defaults to sticky, notice locked', () => {
    expect(observableState()).toEqual({ theme: 'sticky', noticeUnlocked: false });
  });

  it('cannot switch to notice before unlock', () => {
    useThemeStore.getState().setTheme('notice');

    expect(useThemeStore.getState().theme).toBe('sticky');
  });

  it('unlock then switch persists to localStorage', () => {
    useThemeStore.getState().unlockNotice();
    useThemeStore.getState().setTheme('notice');
    expect(useThemeStore.getState().theme).toBe('notice');

    useThemeStore.setState({ theme: 'sticky', noticeUnlocked: false });
    useThemeStore.getState().hydrate();

    expect(observableState()).toEqual({ theme: 'notice', noticeUnlocked: true });
  });

  it('uses the exact persistence key and payload after unlock and switch', () => {
    useThemeStore.getState().unlockNotice();

    expect(localStorage.length).toBe(1);
    expect(localStorage.key(0)).toBe(STORAGE_KEY);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(
      '{"theme":"sticky","noticeUnlocked":true}',
    );

    useThemeStore.getState().setTheme('notice');

    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(
      '{"theme":"notice","noticeUnlocked":true}',
    );
  });

  it('unlocking notice does not switch the current theme', () => {
    useThemeStore.getState().unlockNotice();

    expect(observableState()).toEqual({ theme: 'sticky', noticeUnlocked: true });
  });

  it('allows sticky to be selected after notice is unlocked', () => {
    useThemeStore.getState().unlockNotice();
    useThemeStore.getState().setTheme('notice');

    useThemeStore.getState().setTheme('sticky');

    expect(observableState()).toEqual({ theme: 'sticky', noticeUnlocked: true });
    expect(localStorage.getItem(STORAGE_KEY)).toBe(
      '{"theme":"sticky","noticeUnlocked":true}',
    );
  });

  it.each([
    ['sticky', true, { theme: 'sticky', noticeUnlocked: true }],
    ['notice', true, { theme: 'notice', noticeUnlocked: true }],
  ] as const)(
    'hydrates valid %s state',
    (theme, noticeUnlocked, expected) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, noticeUnlocked }));

      useThemeStore.getState().hydrate();

      expect(observableState()).toEqual(expected);
    },
  );

  it.each([
    ['corrupt JSON', '{oops'],
    ['invalid theme', JSON.stringify({ theme: 'unknown', noticeUnlocked: true })],
    ['nonboolean unlock', JSON.stringify({ theme: 'notice', noticeUnlocked: 'yes' })],
  ])('ignores %s without throwing or changing state', (_label, raw) => {
    useThemeStore.setState({ theme: 'notice', noticeUnlocked: true });
    localStorage.setItem(STORAGE_KEY, raw);

    expect(() => useThemeStore.getState().hydrate()).not.toThrow();
    expect(observableState()).toEqual({ theme: 'notice', noticeUnlocked: true });
  });

  it('normalizes persisted notice while locked to sticky and locked', () => {
    useThemeStore.setState({ theme: 'notice', noticeUnlocked: true });
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ theme: 'notice', noticeUnlocked: false }),
    );

    expect(() => useThemeStore.getState().hydrate()).not.toThrow();
    expect(observableState()).toEqual({ theme: 'sticky', noticeUnlocked: false });
  });

  it('hydrates only theme data and cannot replace store actions', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        theme: 'sticky',
        noticeUnlocked: true,
        setTheme: 'corrupt',
        unlockNotice: null,
        hydrate: false,
      }),
    );

    useThemeStore.getState().hydrate();

    expect(observableState()).toEqual({ theme: 'sticky', noticeUnlocked: true });
    expect(useThemeStore.getState().setTheme).toBeTypeOf('function');
    expect(useThemeStore.getState().unlockNotice).toBeTypeOf('function');
    expect(useThemeStore.getState().hydrate).toBeTypeOf('function');
  });

  it('never mutates the document theme while changing or hydrating state', () => {
    document.documentElement.dataset.theme = 'owned-by-ui';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ theme: 'notice', noticeUnlocked: true }),
    );

    useThemeStore.getState().unlockNotice();
    useThemeStore.getState().setTheme('sticky');
    useThemeStore.getState().hydrate();

    expect(document.documentElement.dataset.theme).toBe('owned-by-ui');
  });
});

describe('theme CSS contract', () => {
  it('defines exact theme tokens and accessible interaction states', () => {
    expect(themesCss).toMatch(
      /:root, \[data-theme='sticky'\] \{[\s\S]*?--bg: #FFF4B3;[\s\S]*?--bg-alt: #F3EEDC;[\s\S]*?--ink: #171A16;[\s\S]*?--accent: #E7DD53;[\s\S]*?--selected: #B9D7C7;[\s\S]*?--warn: #9B4B36;[\s\S]*?--card-radius: 4px;[\s\S]*?--stamp-content: '✓';[\s\S]*?\}/,
    );
    expect(themesCss).toMatch(
      /\[data-theme='notice'\] \{[\s\S]*?--bg: #F3EEDC;[\s\S]*?--bg-alt: #E8E0C8;[\s\S]*?--ink: #171A16;[\s\S]*?--accent: #9B4B36;[\s\S]*?--selected: #E7DD53;[\s\S]*?--warn: #9B4B36;[\s\S]*?--card-radius: 0px;[\s\S]*?--stamp-content: '印';[\s\S]*?\}/,
    );
    expect(themesCss).toMatch(
      /button, label\.option \{ min-width: 44px; min-height: 44px; \}/,
    );
    expect(themesCss).toMatch(
      /:focus-visible \{ outline: 3px solid var\(--warn\); outline-offset: 2px; \}/,
    );
    expect(themesCss).toMatch(
      /label\.option:has\(input:checked\) \{ background: var\(--selected\); border-width: 4px; \}/,
    );
    expect(themesCss).toMatch(
      /label\.option:has\(input:checked\)::after \{ content: var\(--stamp-content\);[\s\S]*?color: var\(--warn\);[\s\S]*?font-weight: bold;[\s\S]*?float: right; \}/,
    );
    expect(themesCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\* \{ animation: none !important; transition: opacity 0\.15s !important; \}[\s\S]*?\}/,
    );
  });
});
