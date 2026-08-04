import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../App';
import { scoreQuiz } from '../core/score';
import { useQuizStore } from '../store/quizStore';
import { useThemeStore } from '../store/themeStore';
import {
  loadDraft,
  loadResult,
  saveDraft,
  saveResult,
  type Draft,
} from '../utils/storage';

const NORMAL_TIME = new Date('2026-08-04T12:00:00+08:00');
const NORMAL_ANSWERS = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];
const HIDDEN_ANSWERS = Array<number>(12).fill(0);
const EMPTY_ANSWERS = Array<number | null>(12).fill(null);
const NORMAL_OUTCOME = scoreQuiz([...NORMAL_ANSWERS], NORMAL_TIME);
const HIDDEN_OUTCOME = scoreQuiz([...HIDDEN_ANSWERS], NORMAL_TIME);
const DRAFT: Draft = {
  schemaVersion: 1,
  answers: [0, 1, 2, 3, 0, 1, 2, 2, 0, 1, 2, null],
  index: 7,
  updatedAt: '2026-08-04T01:02:03.000Z',
};

const ORIGINAL_SHARE = Object.getOwnPropertyDescriptor(window.navigator, 'share');
const ORIGINAL_CLIPBOARD = Object.getOwnPropertyDescriptor(window.navigator, 'clipboard');

function restoreNavigatorProperty(name: 'share' | 'clipboard', descriptor?: PropertyDescriptor) {
  if (descriptor) {
    Object.defineProperty(window.navigator, name, descriptor);
  } else {
    Reflect.deleteProperty(window.navigator, name);
  }
}

function installShare(share?: (data?: ShareData) => Promise<void>) {
  Object.defineProperty(window.navigator, 'share', {
    configurable: true,
    value: share,
  });
}

function installClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
}

function saveOutcome(hidden = false) {
  saveResult({
    schemaVersion: 1,
    answers: hidden ? [...HIDDEN_ANSWERS] : [...NORMAL_ANSWERS],
    outcome: hidden ? HIDDEN_OUTCOME : NORMAL_OUTCOME,
    submittedAt: NORMAL_TIME.toISOString(),
  });
}

function renderResult(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

beforeEach(() => {
  localStorage.clear();
  useQuizStore.setState({ answers: [...EMPTY_ANSWERS], index: 0, outcome: null });
  useThemeStore.setState({ theme: 'sticky', noticeUnlocked: false });
  delete document.documentElement.dataset.theme;
  window.history.replaceState({}, '', '/');
  installShare(undefined);
  installClipboard(vi.fn().mockRejectedValue(new Error('clipboard unavailable')));
});

afterEach(() => {
  vi.restoreAllMocks();
  restoreNavigatorProperty('share', ORIGINAL_SHARE);
  restoreNavigatorProperty('clipboard', ORIGINAL_CLIPBOARD);
});

describe('ResultPage content and comparison', () => {
  it('renders the normal title, body, why details, runner-up, low clarity and six dimensions', async () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    expect(await screen.findByRole('heading', { name: '今天也在杯子堆里', level: 1 }))
      .toBeInTheDocument();
    expect(screen.getByText(
      '你很会把今天调成稍后处理，但现实不会替你收拾残局。先喝水、吃饭、睡觉，明天才有资格继续嘴硬。',
    )).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '为什么是这个结果', level: 2 }))
      .toBeInTheDocument();
    expect(screen.getByText('差一点就是「今天也在不下播」')).toBeInTheDocument();
    expect(screen.getByText('你跨在几种住民之间，第二候选也很像你。'))
      .toBeInTheDocument();
    expect(screen.getByText('六维画像')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'D: 0',
      'F: 0',
      'E: 1',
      'C: 0',
      'B: -1',
      'O: -1',
    ]);
  });

  it('renders a hidden title/body without an almost line and compares its retained first profile', async () => {
    saveOutcome(true);
    renderResult('/zh-CN/result?inv=landlord');

    expect(await screen.findByRole('heading', { name: '今天也在复读', level: 1 }))
      .toBeInTheDocument();
    expect(screen.getByText(
      '你连续选了同一个位置，像极了楼里那只复读的鹩哥。生活也许很机械，但至少你非常、非常稳定。',
    )).toBeInTheDocument();
    expect(screen.queryByText(/差一点就是/)).not.toBeInTheDocument();
    const compare = screen.getByRole('region', { name: '公寓兼容度' });
    expect(within(compare).getByText('你: 今天也在收房租')).toBeInTheDocument();
    expect(within(compare).getByText('Ta: 今天也在收房租')).toBeInTheDocument();
    expect(within(compare).getByText('你们的公寓兼容度：100% 可以合租，试试吧。'))
      .toBeInTheDocument();
  });

  it('localizes an exact high compatibility score and bucket', async () => {
    saveOutcome();
    renderResult('/en/result?inv=yani');

    const compare = await screen.findByRole('region', { name: 'Apartment compatibility' });
    expect(within(compare).getByText('You: Still Buried in Empty Cans')).toBeInTheDocument();
    expect(within(compare).getByText('Them: Still Philosophizing by the Ashtray'))
      .toBeInTheDocument();
    expect(within(compare).getByText('Apartment compatibility: 92% Roommate material. Go for it.'))
      .toBeInTheDocument();
  });

  it('ignores an invalid inviter without rendering the raw id and keeps all disclosures', async () => {
    saveOutcome();
    renderResult('/zh-CN/result?inv=hacker&ref=keep');

    await screen.findByRole('heading', { name: '今天也在杯子堆里' });
    expect(screen.queryByRole('region', { name: '公寓兼容度' })).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('hacker');
    expect(screen.getByText('本测试含烟酒与粗俗笑料的虚构世界观引用，建议 18 岁以上游玩。'))
      .toBeInTheDocument();
    expect(screen.getByText('吸烟与过量饮酒有害健康。本测试不询问你的真实烟酒使用情况。'))
      .toBeInTheDocument();
    expect(screen.getByText('这是非官方同人娱乐测试，不是心理、人格或医学诊断。'))
      .toBeInTheDocument();
  });

  it('hydrates only the persisted result, ignores a coexisting draft and never depends on index', async () => {
    saveDraft(DRAFT);
    saveOutcome();
    useQuizStore.setState({ answers: [...EMPTY_ANSWERS], index: 999, outcome: null });

    renderResult('/zh-CN/result');

    await screen.findByRole('heading', { name: '今天也在杯子堆里' });
    expect(useQuizStore.getState()).toMatchObject({
      answers: NORMAL_ANSWERS,
      index: 999,
      outcome: {
        resultId: 'aru',
        hidden: null,
        first: 'aru',
        second: 'hame',
        normalized: { D: 0, F: 0, E: 1, C: 0, B: -1, O: -1 },
      },
    });
    expect(loadDraft()).toEqual(DRAFT);
  });

  it('keeps the localized no-result fallback query-preserving', async () => {
    renderResult('/en/result?inv=missing&ref=a%20b');

    const start = await screen.findByRole('link', { name: 'Start' });
    expect(start).toHaveAttribute('href', '/en/quiz?inv=missing&ref=a%20b');
  });
});

describe('ResultPage theme and share actions', () => {
  it('hides the theme toggle while the notice theme is locked', async () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    await screen.findByRole('heading', { name: '今天也在杯子堆里' });
    expect(screen.queryByRole('button', { name: '切换主题' })).not.toBeInTheDocument();
  });

  it('toggles both ways and persists the unlocked theme', async () => {
    const user = userEvent.setup();
    saveOutcome();
    useThemeStore.setState({ theme: 'sticky', noticeUnlocked: true });
    renderResult('/zh-CN/result');

    const toggle = await screen.findByRole('button', { name: '切换主题' });
    await user.click(toggle);
    expect(useThemeStore.getState()).toMatchObject({ theme: 'notice', noticeUnlocked: true });
    expect(localStorage.getItem('yanineko.theme.v1')).toBe(
      '{"theme":"notice","noticeUnlocked":true}',
    );
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('notice'));

    await user.click(toggle);
    expect(useThemeStore.getState()).toMatchObject({ theme: 'sticky', noticeUnlocked: true });
    expect(localStorage.getItem('yanineko.theme.v1')).toBe(
      '{"theme":"sticky","noticeUnlocked":true}',
    );
  });

  it('uses native share without writing to the clipboard or claiming a copy', async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);
    installShare(share);
    installClipboard(writeText);
    saveOutcome();
    renderResult('/zh-CN/result');

    await user.click(await screen.findByRole('button', { name: '复制文案' }));

    expect(share).toHaveBeenCalledWith({
      text: '测了废宅公寓，我是「今天也在杯子堆里」。 今天的事，交给明天的我。 ' +
        '差一点就是「今天也在不下播」 http://localhost:3000/zh-CN/ ' +
        '#今天也在摆烂 #废宅公寓测试',
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText('已复制')).not.toBeInTheDocument();
  });

  it('falls back to clipboard when Web Share is unavailable and then shows copied', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    installShare(undefined);
    installClipboard(writeText);
    saveOutcome();
    renderResult('/zh-CN/result');

    await user.click(await screen.findByRole('button', { name: '复制文案' }));

    expect(writeText).toHaveBeenCalledWith(
      '测了废宅公寓，我是「今天也在杯子堆里」。 今天的事，交给明天的我。 ' +
        '差一点就是「今天也在不下播」 http://localhost:3000/zh-CN/ ' +
        '#今天也在摆烂 #废宅公寓测试',
    );
    expect(await screen.findByText('已复制')).toBeInTheDocument();
  });

  it('falls back to clipboard when native share rejects', async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockRejectedValue(new Error('share cancelled'));
    const writeText = vi.fn().mockResolvedValue(undefined);
    installShare(share);
    installClipboard(writeText);
    saveOutcome();
    renderResult('/en/result');

    await user.click(await screen.findByRole('button', { name: 'Copy text' }));

    expect(share).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith(
      'Took the apartment quiz — I\'m "Still Buried in Empty Cans". ' +
        'Today is tomorrow-me\'s problem. ' +
        'One step away from "Still Not Ending the Stream" http://localhost:3000/en/ ' +
        '#StillTrashyToday #ApartmentQuiz',
    );
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });

  it.each([
    [false, 'http://localhost:3000/zh-CN/?inv=aru'],
    [true, 'http://localhost:3000/zh-CN/?inv=landlord'],
  ])('copies the exact %s hidden-corrected invite URL', async (hidden, expected) => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    installClipboard(writeText);
    saveOutcome(hidden);
    renderResult('/zh-CN/result?ref=keep');

    await user.click(await screen.findByRole('button', { name: '拉朋友一起摆烂' }));

    expect(writeText).toHaveBeenCalledWith(expected);
    expect(await screen.findByText('已复制')).toBeInTheDocument();
  });

  it('does not claim copied when share fallback or invite clipboard writes fail', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('permission denied'));
    installShare(undefined);
    installClipboard(writeText);
    saveOutcome();
    renderResult('/zh-CN/result');

    fireEvent.click(await screen.findByRole('button', { name: '复制文案' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('已复制')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '拉朋友一起摆烂' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('已复制')).not.toBeInTheDocument();
  });
});

describe('ResultPage restart', () => {
  it('clears both persisted lifecycles and memory, preserves the complete query and opens Quiz', async () => {
    const user = userEvent.setup();
    saveDraft(DRAFT);
    saveOutcome();
    useQuizStore.setState({
      answers: [...NORMAL_ANSWERS],
      index: 9,
      outcome: NORMAL_OUTCOME,
    });
    renderResult('/zh-CN/result?inv=landlord&ref=a%20b');

    await user.click(await screen.findByRole('link', { name: '再测一次' }));

    await waitFor(() => expect(window.location.pathname).toBe('/zh-CN/quiz'));
    expect(window.location.search).toBe('?inv=landlord&ref=a%20b');
    expect(loadDraft()).toBeNull();
    expect(loadResult()).toBeNull();
    expect(useQuizStore.getState()).toMatchObject({
      answers: EMPTY_ANSWERS,
      index: 0,
      outcome: null,
    });
    expect(screen.getByRole('group', { name: '房租到了，钱包只够先做一件事？' }))
      .toBeInTheDocument();
  });
});
