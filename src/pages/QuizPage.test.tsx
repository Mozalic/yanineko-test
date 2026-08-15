import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../App';
import type { Outcome } from '../core/types';
import { useQuizStore } from '../store/quizStore';
import { UI_ASSETS } from '../uiAssets';
import {
  loadDraft,
  loadResult,
  saveDraft,
  saveResult,
  type Draft,
  type StoredResult,
} from '../utils/storage';

const EMPTY_ANSWERS = Array<number | null>(12).fill(null);
const MIXED_ANSWERS = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];

const OUTCOME: Outcome = {
  resultId: 'kansai',
  hidden: null,
  first: 'kansai',
  second: 'hame',
  firstDistance: 4,
  gap: 1,
  clarity: 'low',
  raw: { D: 1, F: 6, E: 7, C: 3, B: 3, O: 2 },
  normalized: { D: 0, F: 0, E: 1, C: 0, B: -1, O: -1 },
  version: '1.0.0',
};

const RESULT: StoredResult = {
  schemaVersion: 1,
  answers: MIXED_ANSWERS,
  outcome: OUTCOME,
  submittedAt: '2026-08-04T04:00:00.000Z',
};

const DRAFT: Draft = {
  schemaVersion: 1,
  answers: [0, 1, 2, 3, 0, 1, 2, 2, 0, 1, 2, null],
  index: 7,
  updatedAt: '2026-08-04T01:02:03.000Z',
};

function renderApp(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

beforeEach(() => {
  localStorage.clear();
  useQuizStore.setState({
    answers: [...EMPTY_ANSWERS],
    index: 0,
    outcome: null,
  });
  document.documentElement.removeAttribute('lang');
  delete document.documentElement.dataset.theme;
  document.documentElement.style.removeProperty('--wall-art-image');
  document.title = '';
  window.history.replaceState({}, '', '/');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('locale routing and QuizPage', () => {
  it('renders a decor-free rent notice with semantic progress, native radios, and a textual selection stamp', async () => {
    const user = userEvent.setup();
    const { container } = renderApp('/zh-CN/quiz');

    const progressTicket = await screen.findByRole('complementary', { name: '答题进度' });
    expect(within(progressTicket).getByRole('progressbar')).toBeInTheDocument();

    const group = screen.getByRole('group', { name: '房东催租短信比你晨勃还硬，钱包比用过的安全套还空，只够干一票，你选？' });
    expect(within(group).getAllByRole('radio')).toHaveLength(4);
    expect(within(group).getAllByText(/^[A-D]$/).map((node) => node.textContent))
      .toEqual(['A', 'B', 'C', 'D']);

    await user.click(within(group).getAllByRole('radio')[2]);

    expect(within(group).getByText(/已勾选/)).toBeVisible();
    expect(container.querySelector('.quiz-decor')).toBeNull();
    expect(container.querySelector('img.scene-decor')).toBeNull();
    expect(group).toBeVisible();
    expect(within(group).getAllByRole('radio')).toHaveLength(4);
  });

  it('renders the validated locale question in a native fieldset with four radios', async () => {
    renderApp('/ja-JP/quiz?inv=cat');

    const group = await screen.findByRole('group', {
      name: '家賃督促が朝勃ちより硬い。財布は使い捨てのゴムより空っぽ。一発分しかない。どれにする？',
    });
    expect(group.tagName).toBe('FIELDSET');
    expect(within(group).getByText('家賃督促が朝勃ちより硬い。財布は使い捨てのゴムより空っぽ。一発分しかない。どれにする？').tagName)
      .toBe('LEGEND');
    expect(within(group).getAllByRole('radio')).toHaveLength(4);
  });

  it('stores a selected answer without auto-advancing and updates real progress', async () => {
    const user = userEvent.setup();
    renderApp('/zh-CN/quiz');
    const radios = await screen.findAllByRole('radio');

    await user.click(radios[1]);

    expect(radios[1]).toBeChecked();
    expect(useQuizStore.getState().answers[0]).toBe(1);
    expect(useQuizStore.getState().index).toBe(0);
    expect(screen.getByRole('group', { name: '房东催租短信比你晨勃还硬，钱包比用过的安全套还空，只够干一票，你选？' }))
      .toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '1');
  });

  it('keeps Next disabled until answered and supports Next and Prev navigation', async () => {
    const user = userEvent.setup();
    renderApp('/zh-CN/quiz');

    const previous = await screen.findByRole('button', { name: '上一题' });
    const next = screen.getByRole('button', { name: '下一题' });
    expect(previous).toBeDisabled();
    expect(next).toBeDisabled();

    await user.click(screen.getAllByRole('radio')[0]);
    expect(next).toBeEnabled();
    await user.click(next);

    expect(screen.getByRole('group', { name: '家里突然来消息：「现在拍一张你房间给我看」，你：' }))
      .toBeInTheDocument();
    expect(previous).toBeEnabled();
    await user.click(previous);
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
  });

  it('uses the localized final label and enables finish only after all answers exist', async () => {
    const user = userEvent.setup();
    useQuizStore.setState({
      answers: [...MIXED_ANSWERS.slice(0, 11), null],
      index: 11,
      outcome: null,
    });
    renderApp('/en/quiz');

    const finish = await screen.findByRole('button', { name: 'Show me my room' });
    expect(finish).toBeDisabled();
    await user.click(screen.getAllByRole('radio')[0]);
    expect(finish).toBeEnabled();
    expect(useQuizStore.getState().index).toBe(11);
  });

  it('completes all twelve native-radio questions with Tab, Space, and Enter', async () => {
    const user = userEvent.setup();
    renderApp('/zh-CN/quiz?inv=keyboard');
    const banner = await screen.findByRole('banner');
    const homeLink = within(banner).getByRole('link', { name: '今天也在摆烂' });
    const githubLink = within(banner).getByRole('link', { name: 'GitHub' });

    for (let questionIndex = 0; questionIndex < 12; questionIndex += 1) {
      const radios = await screen.findAllByRole('radio');
      expect(radios).toHaveLength(4);
      expect(radios[0]).not.toBeChecked();

      await user.tab();
      expect(homeLink).toHaveFocus();
      await user.tab();
      expect(githubLink).toHaveFocus();
      await user.tab();
      expect(radios[0]).toHaveFocus();
      await user.keyboard('[Space]');
      expect(radios[0]).toBeChecked();
      expect(useQuizStore.getState().answers[questionIndex]).toBe(0);

      await user.tab();
      if (questionIndex > 0) {
        expect(screen.getByRole('button', { name: '上一题' })).toHaveFocus();
        await user.tab();
      }

      const action = screen.getByRole('button', {
        name: questionIndex === 11 ? '看我会住进哪一间' : '下一题',
      });
      expect(action).toBeEnabled();
      expect(action).toHaveFocus();
      await user.keyboard('[Enter]');

      if (questionIndex < 11) {
        await waitFor(() => expect(useQuizStore.getState().index).toBe(questionIndex + 1));
      }
    }

    await waitFor(() => expect(window.location.pathname).toBe('/zh-CN/result'));
    expect(window.location.search).toBe('?inv=keyboard');
    expect(await screen.findByRole('main')).toBeInTheDocument();
    expect(useQuizStore.getState().answers).toEqual(Array(12).fill(0));
    expect(useQuizStore.getState().outcome).not.toBeNull();
  });

  it('hydrates only a coexisting draft on Quiz and leaves the saved result untouched', async () => {
    saveDraft(DRAFT);
    saveResult(RESULT);
    useQuizStore.setState({
      answers: [...MIXED_ANSWERS],
      index: 3,
      outcome: OUTCOME,
    });

    renderApp('/zh-CN/quiz');

    await screen.findByRole('group', { name: '冰箱里只剩过期食物，胃在抗议，裤裆也空着，你：' });
    expect(useQuizStore.getState()).toMatchObject({
      answers: DRAFT.answers,
      index: 7,
      outcome: null,
    });
    expect(screen.getAllByRole('radio')[2]).toBeChecked();
    expect(loadResult()).toEqual(RESULT);
  });

  it('submits Q12-D without touching legacy theme storage and preserves the query', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-05-31T04:00:00.000Z'));
    const legacyTheme = JSON.stringify({ theme: 'notice', noticeUnlocked: true });
    localStorage.setItem('yanineko.theme.v1', legacyTheme);
    saveDraft({
      ...DRAFT,
      answers: [...MIXED_ANSWERS.slice(0, 11), null],
      index: 11,
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    renderApp('/zh-CN/quiz?debug=1&ending=rentPaid&inv=yani&ref=keep');
    await screen.findByRole('group', { name: '结果马上要弹出来了，你最真实的念头是？' });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);

    fireEvent.click(screen.getAllByRole('radio')[3]);
    const finish = screen.getByRole('button', { name: '看我会住进哪一间' });
    expect(finish).toBeEnabled();
    fireEvent.click(finish);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/zh-CN/result');
    });
    expect(window.location.search).toBe('?debug=1&ending=rentPaid&inv=yani&ref=keep');
    expect(await screen.findByRole('heading', { name: '今天也在准时交租' }))
      .toBeInTheDocument();
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
    });
    expect(localStorage.getItem('yanineko.theme.v1')).toBe(legacyTheme);
    expect(setItem).not.toHaveBeenCalledWith('yanineko.theme.v1', expect.any(String));
    expect(loadDraft()).toBeNull();
    expect(loadResult()).toMatchObject({
      schemaVersion: 1,
      answers: [...MIXED_ANSWERS.slice(0, 11), 3],
      submittedAt: '2026-05-31T04:00:00.000Z',
      outcome: { resultId: 'noSmokingDay', hidden: 'noSmokingDay' },
    });
  });
});

describe('HomePage and ResultPage routing', () => {
  it('shows localized home copy, all disclosures, four query-preserving locales, and no stale Continue', async () => {
    const user = userEvent.setup();
    renderApp('/zh-CN/?inv=cat&ref=a%20b');

    expect(await screen.findByRole('heading', { name: '今天也在摆烂' })).toBeInTheDocument();
    expect(screen.getByText('废宅公寓生存测试：12 题测出你是哪种活法')).toBeInTheDocument();
    expect(screen.getByText('本测试含吸烟、饮酒、药物滥用与低俗笑料等虚构内容，建议年满 18 岁再游玩。'))
      .toBeInTheDocument();
    expect(screen.getByText('吸烟、过量饮酒和滥用药物有害健康。本测试不会询问你的真实使用情况。'))
      .toBeInTheDocument();
    expect(screen.getByText('这是非官方同人娱乐测试，不是心理、人格或医学诊断。'))
      .toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '继续上次' })).not.toBeInTheDocument();

    const localeLinks = within(screen.getByRole('navigation', { name: '语言选择' }))
      .getAllByRole('link');
    expect(localeLinks).toHaveLength(4);
    expect(localeLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/zh-CN/?inv=cat&ref=a%20b',
      '/zh-TW/?inv=cat&ref=a%20b',
      '/ja-JP/?inv=cat&ref=a%20b',
      '/en/?inv=cat&ref=a%20b',
    ]);
    const start = screen.getByRole('link', { name: '开始测试' });
    expect(start).toHaveAttribute('href', '/zh-CN/quiz?inv=cat&ref=a%20b');

    await user.click(start);
    await waitFor(() => expect(window.location.pathname).toBe('/zh-CN/quiz'));
    expect(window.location.search).toBe('?inv=cat&ref=a%20b');
  });

  it('shows a query-preserving Continue for a saved draft and preserves query on locale switch', async () => {
    const user = userEvent.setup();
    saveDraft(DRAFT);
    renderApp('/zh-CN/?inv=cat&ref=keep');

    const continueLink = await screen.findByRole('link', { name: '继续上次' });
    expect(continueLink).toHaveAttribute('href', '/zh-CN/quiz?inv=cat&ref=keep');
    const english = screen.getByRole('link', { name: 'en' });
    await user.click(english);

    expect(await screen.findByRole('heading', { name: 'Still Trashy Today' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/en/');
    expect(window.location.search).toBe('?inv=cat&ref=keep');
  });

  it('hydrates only Result on direct reload, ignores index and draft, and renders disclosures', async () => {
    saveDraft(DRAFT);
    saveResult(RESULT);
    useQuizStore.setState({ answers: [...EMPTY_ANSWERS], index: 999, outcome: null });

    renderApp('/zh-TW/result?debug=1&ending=rentPaid&inv=yani&ref=keep');

    expect(await screen.findByRole('heading', { name: '今天也在準時繳房租' }))
      .toBeInTheDocument();
    expect(screen.getByText('本測驗含吸菸、飲酒、藥物濫用與低俗笑料等虛構內容，建議年滿 18 歲再遊玩。'))
      .toBeInTheDocument();
    expect(screen.getByText('吸菸、過量飲酒和藥物濫用有害健康。本測驗不會詢問你的真實使用情況。'))
      .toBeInTheDocument();
    expect(screen.getByText('這是非官方同人娛樂測驗，不是心理、人格或醫學診斷。'))
      .toBeInTheDocument();
    expect(screen.getByRole('link', { name: '再測一次' }))
      .toHaveAttribute(
        'href',
        '/zh-TW/quiz?debug=1&ending=rentPaid&inv=yani&ref=keep',
      );
    expect(useQuizStore.getState()).toMatchObject({
      answers: RESULT.answers,
      index: 999,
      outcome: OUTCOME,
    });
    expect(loadDraft()).toEqual(DRAFT);
  });

  it('offers a localized query-preserving Quiz fallback when no result exists', async () => {
    renderApp('/en/result?inv=missing&ref=keep');

    const fallback = await screen.findByRole('link', { name: 'Start' });
    expect(fallback).toHaveAttribute('href', '/en/quiz?inv=missing&ref=keep');
    expect(screen.getByText('Fictional world with smoking, drinking, medication misuse and crude jokes. 18+ recommended.'))
      .toBeInTheDocument();
    expect(screen.getByText('Smoking, excessive drinking and medication misuse harm your health. We never ask about your real habits.'))
      .toBeInTheDocument();
    expect(screen.getByText('Unofficial fan-made quiz for fun. Not a psychological or medical assessment.'))
      .toBeInTheDocument();
  });
});

describe('runtime document effects', () => {
  it('detects the root locale, preserves the query, and ignores legacy theme metadata', async () => {
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['ja-JP', 'en-US']);
    localStorage.setItem(
      'yanineko.theme.v1',
      JSON.stringify({ theme: 'notice', noticeUnlocked: true }),
    );

    renderApp('/?inv=cat&ref=a%20b');

    expect(await screen.findByRole('heading', { name: '今日もダメ人間' })).toBeInTheDocument();
    await waitFor(() => expect(document.documentElement).not.toHaveAttribute('data-theme'));
    expect(document.documentElement.style.getPropertyValue('--wall-art-image'))
      .toBe(`url("${UI_ASSETS.wall}")`);
    expect(window.location.pathname).toBe('/ja-JP/');
    expect(window.location.search).toBe('?inv=cat&ref=a%20b');
    expect(document.documentElement.lang).toBe('ja-JP');
    expect(document.title).toBe('今日もダメ人間');
  });

  it('falls back invalid locale content and document metadata safely to zh-CN', async () => {
    renderApp('/not-a-locale/quiz?inv=keep');

    expect(await screen.findByRole('group', { name: '房东催租短信比你晨勃还硬，钱包比用过的安全套还空，只够干一票，你选？' }))
      .toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(document.title).toBe('今天也在摆烂');
    expect(window.location.search).toBe('?inv=keep');
  });
});
