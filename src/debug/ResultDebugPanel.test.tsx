import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { BrowserRouter } from 'react-router-dom';

import type { Locale } from '../i18n';
import { ResultDebugPanel, type ResultDebugPanelProps } from './ResultDebugPanel';

function renderPanel(path: string, props: ResultDebugPanelProps) {
  window.history.replaceState({}, '', path);
  return render(
    <BrowserRouter>
      <ResultDebugPanel {...props} />
    </BrowserRouter>,
  );
}

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('ResultDebugPanel', () => {
  it('starts collapsed with an accessible toggle', () => {
    renderPanel('/zh-CN/result?debug=1&inv=yani', {
      locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
    });

    const toggle = screen.getByRole('button', { name: '结局调试' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('shows actual plus eight regular and three hidden choices', async () => {
    const user = userEvent.setup();
    renderPanel('/zh-CN/result?debug=1', {
      locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
    });

    await user.click(screen.getByRole('button', { name: '结局调试' }));

    expect(screen.getAllByRole('radio')).toHaveLength(12);
    expect(screen.getByRole('group', { name: '常规结局' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '隐藏结局' })).toBeInTheDocument();
  });

  it('sets ending and preserves every other parameter', async () => {
    const user = userEvent.setup();
    renderPanel('/zh-CN/result?debug=1&inv=yani&ref=a%20b&x=1', {
      locale: 'zh-CN', selectedEnding: null, hasActualOutcome: true,
    });

    await user.click(screen.getByRole('button', { name: '结局调试' }));
    await user.click(screen.getByRole('radio', { name: /准时交租/ }));

    expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
      debug: '1', inv: 'yani', ref: 'a b', x: '1', ending: 'rentPaid',
    });
  });

  it('removes only ending when actual is selected', async () => {
    const user = userEvent.setup();
    renderPanel('/en/result?debug=1&ending=repeater&ref=keep', {
      locale: 'en', selectedEnding: 'repeater', hasActualOutcome: true,
    });

    await user.click(screen.getByRole('button', { name: 'Ending debug' }));
    await user.click(screen.getByRole('radio', { name: 'Actual result' }));

    expect(window.location.search).toBe('?debug=1&ref=keep');
  });

  it('selects yani and disables actual when no persisted result exists', async () => {
    const user = userEvent.setup();
    renderPanel('/en/result?debug=1', {
      locale: 'en', selectedEnding: 'yani', hasActualOutcome: false,
    });

    await user.click(screen.getByRole('button', { name: 'Ending debug' }));

    expect(screen.getByRole('radio', { name: 'Actual result' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /Smoke Cloud/ })).toBeChecked();
  });

  it.each(['zh-CN', 'zh-TW', 'ja-JP', 'en'] as const)(
    'does not expose debug message IDs in %s',
    async (locale: Locale) => {
      const user = userEvent.setup();
      renderPanel(`/${locale}/result?debug=1`, {
        locale, selectedEnding: null, hasActualOutcome: true,
      });

      await user.click(screen.getByRole('button'));

      expect(document.body.textContent).not.toMatch(/^debug\./m);
    },
  );
});
