import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const cardMocks = vi.hoisted(() => ({
  loadCardAssets: vi.fn(),
}));

vi.mock('../share/card', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../share/card')>();
  return { ...actual, loadCardAssets: cardMocks.loadCardAssets };
});

import App from '../App';
import { ARTWORKS } from '../artwork';
import { scoreQuiz } from '../core/score';
import { DEBUG_ENDING_IDS } from '../debug/resultPreview';
import { t } from '../i18n';
import { useQuizStore } from '../store/quizStore';
import { UI_ASSETS } from '../uiAssets';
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
const ORIGINAL_GET_CONTEXT = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype,
  'getContext',
);
const ORIGINAL_TO_BLOB = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'toBlob');
const ORIGINAL_ANCHOR_CLICK = Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype, 'click');
const ORIGINAL_CREATE_OBJECT_URL = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
const ORIGINAL_REVOKE_OBJECT_URL = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');

type PaintStyle = string | CanvasGradient | CanvasPattern;

interface CanvasCall {
  fn: 'drawImage' | 'fillRect' | 'strokeRect' | 'fillText';
  args: readonly unknown[];
  fillStyle: PaintStyle;
  strokeStyle: PaintStyle;
}

interface FakeCanvasContext {
  calls: CanvasCall[];
  fillStyle: PaintStyle;
  strokeStyle: PaintStyle;
  font: string;
  textAlign: CanvasTextAlign;
  lineWidth: number;
  drawImage: (
    image: CanvasImageSource,
    dx: number,
    dy: number,
    dWidth: number,
    dHeight: number,
  ) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  strokeRect: (x: number, y: number, w: number, h: number) => void;
  fillText: (text: string, x: number, y: number) => void;
  measureText: (text: string) => TextMetrics;
}

interface RenderedCanvas {
  canvas: HTMLCanvasElement;
  context: FakeCanvasContext;
}

interface BlobCall {
  canvas: HTMLCanvasElement;
  type: string | undefined;
}

interface DownloadClick {
  download: string;
  href: string;
}

let renderedCanvases: RenderedCanvas[] = [];
let blobCalls: BlobCall[] = [];
let downloadClicks: DownloadClick[] = [];
let createdObjectUrls: Blob[] = [];
let revokedObjectUrls: string[] = [];

function restoreNavigatorProperty(name: 'share' | 'clipboard', descriptor?: PropertyDescriptor) {
  if (descriptor) {
    Object.defineProperty(window.navigator, name, descriptor);
  } else {
    Reflect.deleteProperty(window.navigator, name);
  }
}

function restoreProperty(target: object, name: PropertyKey, descriptor?: PropertyDescriptor) {
  if (descriptor) {
    Object.defineProperty(target, name, descriptor);
  } else {
    Reflect.deleteProperty(target, name);
  }
}

function textMetrics(width: number): TextMetrics {
  return {
    width,
    actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: width,
    fontBoundingBoxAscent: 0,
    fontBoundingBoxDescent: 0,
    actualBoundingBoxAscent: 0,
    actualBoundingBoxDescent: 0,
    emHeightAscent: 0,
    emHeightDescent: 0,
    hangingBaseline: 0,
    alphabeticBaseline: 0,
    ideographicBaseline: 0,
  };
}

function fakeCanvasContext(): FakeCanvasContext {
  const context: FakeCanvasContext = {
    calls: [],
    fillStyle: '',
    strokeStyle: '',
    font: '',
    textAlign: 'start',
    lineWidth: 1,
    drawImage(image, dx, dy, dWidth, dHeight) {
      context.calls.push({
        fn: 'drawImage',
        args: [image, dx, dy, dWidth, dHeight],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
      });
    },
    fillRect(x, y, w, h) {
      context.calls.push({
        fn: 'fillRect',
        args: [x, y, w, h],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
      });
    },
    strokeRect(x, y, w, h) {
      context.calls.push({
        fn: 'strokeRect',
        args: [x, y, w, h],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
      });
    },
    fillText(text, x, y) {
      context.calls.push({
        fn: 'fillText',
        args: [text, x, y],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
      });
    },
    measureText(text) {
      return textMetrics(text.length * 16);
    },
  };

  return context;
}

function installCanvasDom(contextAvailable = true) {
  renderedCanvases = [];
  blobCalls = [];
  downloadClicks = [];
  createdObjectUrls = [];
  revokedObjectUrls = [];

  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value(this: HTMLCanvasElement, contextId: string) {
      if (contextId !== '2d' || !contextAvailable) return null;
      const context = fakeCanvasContext();
      renderedCanvases.push({ canvas: this, context });
      return context;
    },
  });
  Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
    configurable: true,
    writable: true,
    value(
      this: HTMLCanvasElement,
      callback: BlobCallback,
      type?: string,
    ) {
      blobCalls.push({ canvas: this, type });
      callback(new Blob(['png'], { type: type ?? '' }));
    },
  });
  Object.defineProperty(HTMLAnchorElement.prototype, 'click', {
    configurable: true,
    writable: true,
    value(this: HTMLAnchorElement) {
      downloadClicks.push({ download: this.download, href: this.href });
    },
  });
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value(blob: Blob) {
      createdObjectUrls.push(blob);
      return `blob:yanineko-card-${createdObjectUrls.length}`;
    },
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value(url: string) {
      revokedObjectUrls.push(url);
    },
  });
}

function drawnText(context: FakeCanvasContext): string {
  return context.calls
    .filter((call) => call.fn === 'fillText')
    .map((call) => String(call.args[0]))
    .join(' ');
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
  delete document.documentElement.dataset.theme;
  window.history.replaceState({}, '', '/');
  installShare(undefined);
  installClipboard(vi.fn().mockRejectedValue(new Error('clipboard unavailable')));
  installCanvasDom();
  cardMocks.loadCardAssets.mockReset();
  cardMocks.loadCardAssets.mockResolvedValue({});
});

afterEach(() => {
  vi.restoreAllMocks();
  restoreNavigatorProperty('share', ORIGINAL_SHARE);
  restoreNavigatorProperty('clipboard', ORIGINAL_CLIPBOARD);
  restoreProperty(HTMLCanvasElement.prototype, 'getContext', ORIGINAL_GET_CONTEXT);
  restoreProperty(HTMLCanvasElement.prototype, 'toBlob', ORIGINAL_TO_BLOB);
  restoreProperty(HTMLAnchorElement.prototype, 'click', ORIGINAL_ANCHOR_CLICK);
  restoreProperty(URL, 'createObjectURL', ORIGINAL_CREATE_OBJECT_URL);
  restoreProperty(URL, 'revokeObjectURL', ORIGINAL_REVOKE_OBJECT_URL);
});

describe('ResultPage content and comparison', () => {
  it('builds a localized resident dossier from the outcome artwork and plain-language dimensions', async () => {
    saveOutcome();
    const { container } = renderResult('/zh-CN/result');

    expect(await screen.findByRole('img', { name: '酒精猫坐在待整理杯罐旁的插画' }))
      .toHaveAttribute('src', '/generated/artwork/aru.webp');
    expect(screen.getByText('酒精猫')).toBeVisible();
    expect(screen.getByText('差一点就是「今天也在不下播」')).toBeVisible();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '生活打理0',
      '投入程度0',
      '表达方式1',
      '照顾倾向0',
      '边界反应-1',
      '秩序偏好-1',
    ]);

    const primaryActions = screen.getByRole('group', { name: '分享与下载' });
    expect(within(primaryActions).getByRole('button', { name: '复制文案' }))
      .toHaveAttribute('data-action', 'primary');
    expect(within(primaryActions).getAllByRole('button', { name: /下载结果图/ }))
      .toHaveLength(2);
    expect(screen.getByRole('button', { name: '拉朋友一起摆烂' }))
      .toHaveAttribute('data-action', 'secondary');
    expect(screen.getByRole('link', { name: '再测一次' }))
      .toHaveAttribute('data-action', 'tertiary');
    const decoration = container.querySelector(`img[src="${UI_ASSETS.decor.result}"]`);
    expect(decoration).toHaveAttribute('aria-hidden', 'true');
    fireEvent.error(decoration!);
    expect(container.querySelector(`img[src="${UI_ASSETS.decor.result}"]`)).toBeNull();
    expect(screen.getByRole('heading', { name: '今天也在杯子堆里', level: 1 })).toBeVisible();
    expect(primaryActions).toBeVisible();
  });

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
      '生活打理0',
      '投入程度0',
      '表达方式1',
      '照顾倾向0',
      '边界反应-1',
      '秩序偏好-1',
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
    expect(screen.queryByText('你跨在几种住民之间，第二候选也很像你。'))
      .not.toBeInTheDocument();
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
    expect(screen.getByText('本测试含吸烟、饮酒、药物滥用与低俗笑料等虚构内容，建议年满 18 岁再游玩。'))
      .toBeInTheDocument();
    expect(screen.getByText('吸烟、过量饮酒和滥用药物有害健康。本测试不会询问你的真实使用情况。'))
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

  it('keeps the localized no-result fallback query-preserving and on the shared 44px action contract', async () => {
    renderResult('/en/result?inv=missing&ref=a%20b');

    const start = await screen.findByRole('link', { name: 'Start' });
    expect(start).toHaveAttribute('href', '/en/quiz?inv=missing&ref=a%20b');
    expect(start).toHaveAttribute('data-action', 'primary');
    expect(start.parentElement).toHaveClass('page-actions');
  });
});

describe('ResultPage ending debug preview', () => {
  it('does not expose debug controls without the exact gate', async () => {
    saveOutcome();
    renderResult('/zh-CN/result?debug=0&ending=rentPaid');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.title`),
    );
    expect(screen.queryByRole('button', { name: t('zh-CN', 'debug.toggle') }))
      .not.toBeInTheDocument();
  });

  it('opens a requested ending without a persisted result', async () => {
    renderResult('/zh-CN/result?debug=1&ending=rentPaid&inv=landlord');
    expect(await screen.findByRole('heading', {
      name: t('zh-CN', 'result.rentPaid.title'), level: 1,
    })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: t('zh-CN', 'art.rentPaid.alt') }))
      .toHaveAttribute('src', '/generated/artwork/rentPaid.webp');
  });

  it('renders imoko debug meters from the canonical profile rather than zero placeholders', async () => {
    const { container } = renderResult('/en/result?debug=1&ending=imoko');

    await screen.findByRole('heading', { name: t('en', 'result.imoko.title'), level: 1 });
    expect(Array.from(container.querySelectorAll('.dimension-profile meter')).map((meter) => ({
      label: meter.getAttribute('aria-label'), value: (meter as HTMLMeterElement).value,
    }))).toEqual([
      { label: 'Life upkeep', value: -2 },
      { label: 'Fixation', value: 1 },
      { label: 'Expression', value: 1 },
      { label: 'Care instinct', value: 1 },
      { label: 'Boundaries', value: 2 },
      { label: 'Planning', value: 1 },
    ]);
  });

  it('uses preview outcome for card assets and filename', async () => {
    const user = userEvent.setup();
    renderResult('/en/result?debug=1&ending=rentPaid');
    await user.click(await screen.findByRole('button', { name: /Download result card 3:4/ }));
    expect(cardMocks.loadCardAssets).toHaveBeenCalledWith('rentPaid', 'standard');
    expect(downloadClicks[0].download).toBe('yanineko-rentPaid-standard.png');
    expect(drawnText(renderedCanvases[0].context)).toContain('Still Paying Rent on Time');
  });

  it('uses the preview outcome in shared text instead of the persisted result', async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    installShare(share);
    saveOutcome();
    renderResult('/en/result?debug=1&ending=rentPaid');

    await user.click(await screen.findByRole('button', { name: t('en', 'share.copy') }));

    expect(share).toHaveBeenCalledWith({
      text: expect.stringContaining('Still Paying Rent on Time'),
    });
    expect(share.mock.calls[0][0]?.text).not.toContain('Still Buried in Empty Cans');
  });

  it('disables invite for every synthetic preview and explains why', async () => {
    renderResult('/en/result?debug=1');
    const invite = await screen.findByRole('button', { name: /Invite/ });
    expect(invite).toBeDisabled();
    expect(screen.getByText('Invite links are disabled in debug previews.')).toBeVisible();
  });

  it('changes only URL state and keeps persisted state byte-identical', async () => {
    const user = userEvent.setup();
    saveOutcome();
    saveDraft(DRAFT);
    localStorage.setItem('unrelated', 'keep-me');
    renderResult('/en/result?debug=1&ref=keep');
    await screen.findByRole('heading', { level: 1 });
    const stateSnapshot = () => JSON.stringify({
      answers: useQuizStore.getState().answers,
      index: useQuizStore.getState().index,
      outcome: useQuizStore.getState().outcome,
    });
    const storageSnapshot = () => Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index)!;
      return [key, localStorage.getItem(key)] as const;
    }).sort(([left], [right]) => left.localeCompare(right));
    const beforeStore = stateSnapshot();
    const beforeStorage = storageSnapshot();
    const submit = vi.spyOn(useQuizStore.getState(), 'submit');
    const reset = vi.spyOn(useQuizStore.getState(), 'reset');
    await user.click(await screen.findByRole('button', { name: 'Ending debug' }));
    await user.click(screen.getByRole('radio', { name: 'Still Paying Rent on Time' }));
    expect(stateSnapshot()).toBe(beforeStore);
    expect(storageSnapshot()).toEqual(beforeStorage);
    expect(submit).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
    expect(window.location.search).toContain('ending=rentPaid');
  });

  it.each(DEBUG_ENDING_IDS)('renders debug ending %s through the normal mapping', async (id) => {
    renderResult(`/en/result?debug=1&ending=${id}`);
    expect(await screen.findByRole('heading', {
      level: 1,
      name: t('en', `result.${id}.title`),
    })).toBeVisible();
    expect(screen.getByRole('img', { name: t('en', `art.${id}.alt`) }))
      .toHaveAttribute('src', ARTWORKS[id].src);
  });

  it('falls back from an invalid ending to the hydrated actual result', async () => {
    saveOutcome();
    renderResult('/en/result?debug=1&ending=bogus');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      t('en', `result.${NORMAL_OUTCOME.resultId}.title`),
    );
    expect(screen.queryByText('bogus')).not.toBeInTheDocument();
  });

  it('selects the safe yani preview when debug has no persisted result', async () => {
    const user = userEvent.setup();
    renderResult('/en/result?debug=1');
    expect(await screen.findByRole('heading', {
      level: 1,
      name: t('en', 'result.yani.title'),
    })).toBeVisible();
    await user.click(screen.getByRole('button', { name: t('en', 'debug.toggle') }));
    expect(screen.getByRole('radio', { name: t('en', 'result.yani.title') })).toBeChecked();
  });

  it('restores the real invite after selecting Actual result', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/en/result?debug=1&ending=rentPaid&ref=keep');
    const invite = await screen.findByRole('button', { name: t('en', 'share.invite') });
    expect(invite).toBeDisabled();
    await user.click(screen.getByRole('button', { name: t('en', 'debug.toggle') }));
    await user.click(screen.getByRole('radio', { name: t('en', 'debug.actual') }));
    await waitFor(() => expect(invite).toBeEnabled());
    expect(new URLSearchParams(window.location.search).has('ending')).toBe(false);
    expect(new URLSearchParams(window.location.search).get('ref')).toBe('keep');
  });
});

describe('ResultPage share actions', () => {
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

  it('does not enter the clipboard fallback when native share rejects after unmount', async () => {
    let rejectShare: ((reason?: unknown) => void) | undefined;
    const share = vi.fn(() => new Promise<void>((_resolve, reject) => {
      rejectShare = reject;
    }));
    const writeText = vi.fn().mockResolvedValue(undefined);
    installShare(share);
    installClipboard(writeText);
    saveOutcome();
    const view = renderResult('/en/result');

    fireEvent.click(await screen.findByRole('button', { name: 'Copy text' }));
    expect(share).toHaveBeenCalledOnce();
    view.unmount();

    await act(async () => {
      rejectShare?.(new Error('share rejected after unmount'));
      await Promise.resolve();
    });

    expect(writeText).not.toHaveBeenCalled();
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

  it('offers both localized card download formats', async () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    expect(await screen.findByRole('button', { name: '下载结果图 3:4' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: '下载结果图 9:16' }))
      .toBeInTheDocument();
  });

  it.each([
    ['standard', '下载结果图 3:4', 1080, 1440, 'yanineko-aru-standard.png'],
    ['story', '下载结果图 9:16', 1080, 1920, 'yanineko-aru-story.png'],
  ])(
    'downloads the exact %s canvas and filename',
    async (_size, label, width, height, filename) => {
      const user = userEvent.setup();
      saveOutcome();
      renderResult('/zh-CN/result');

      await user.click(await screen.findByRole('button', { name: label }));

      expect(renderedCanvases).toHaveLength(1);
      expect(renderedCanvases[0].canvas).toMatchObject({ width, height });
      expect(blobCalls).toHaveLength(1);
      expect(blobCalls[0]).toMatchObject({ type: 'image/png' });
      expect(downloadClicks).toEqual([{
        download: filename,
        href: 'blob:yanineko-card-1',
      }]);
      expect(createdObjectUrls).toHaveLength(1);
      expect(revokedObjectUrls).toEqual(['blob:yanineko-card-1']);
    },
  );

  it('locks both download formats while assets load and ignores a concurrent request', async () => {
    let resolveAssets: ((assets: object) => void) | undefined;
    cardMocks.loadCardAssets.mockReturnValueOnce(new Promise((resolve) => {
      resolveAssets = resolve;
    }));
    saveOutcome();
    renderResult('/zh-CN/result');
    const standard = await screen.findByRole('button', { name: '下载结果图 3:4' });
    const story = screen.getByRole('button', { name: '下载结果图 9:16' });

    act(() => {
      standard.click();
      story.click();
    });

    expect(cardMocks.loadCardAssets).toHaveBeenCalledOnce();
    expect(cardMocks.loadCardAssets).toHaveBeenCalledWith('aru', 'standard');
    expect(standard).toBeDisabled();
    expect(story).toBeDisabled();
    expect(standard).toHaveAttribute('aria-busy', 'true');
    expect(story).toHaveAttribute('aria-busy', 'true');

    resolveAssets?.({});

    await waitFor(() => expect(downloadClicks).toHaveLength(1));
    expect(standard).toBeEnabled();
    expect(story).toBeEnabled();
    expect(standard).not.toHaveAttribute('aria-busy');
    expect(story).not.toHaveAttribute('aria-busy');
  });

  it('falls back to a complete text card when the asset loader rejects', async () => {
    const user = userEvent.setup();
    cardMocks.loadCardAssets.mockRejectedValueOnce(new Error('images unavailable'));
    saveOutcome();
    renderResult('/en/result');

    await user.click(await screen.findByRole('button', {
      name: 'Download result card 3:4',
    }));

    await waitFor(() => expect(downloadClicks).toHaveLength(1));
    expect(drawnText(renderedCanvases[0].context)).toContain('Still Buried in Empty Cans');
    expect(drawnText(renderedCanvases[0].context)).toContain('Fictional world with smoking');
    expect(screen.getByRole('button', { name: 'Download result card 3:4' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Download result card 9:16' })).toBeEnabled();
  });

  it('recovers from encoding failure without disabling copy, invite, or restart', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    installClipboard(writeText);
    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
      configurable: true,
      writable: true,
      value(_callback: BlobCallback) {
        _callback(null);
      },
    });
    saveOutcome();
    renderResult('/zh-CN/result?ref=keep');
    const standard = await screen.findByRole('button', { name: '下载结果图 3:4' });

    await user.click(standard);

    await waitFor(() => expect(standard).toBeEnabled());
    expect(screen.getByRole('button', { name: '下载结果图 9:16' })).toBeEnabled();
    expect(downloadClicks).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '复制文案' }));
    await user.click(screen.getByRole('button', { name: '拉朋友一起摆烂' }));
    expect(writeText).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('link', { name: '再测一次' }));
    await waitFor(() => expect(window.location.pathname).toBe('/zh-CN/quiz'));
    expect(window.location.search).toBe('?ref=keep');
  });

  it('draws with the current locale, single palette, base URL and valid inviter', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/en/result?inv=yani&ref=keep');

    await user.click(await screen.findByRole('button', {
      name: 'Download result card 3:4',
    }));

    const context = renderedCanvases[0].context;
    expect(context.calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1440],
      fillStyle: '#74745E',
    });
    expect(drawnText(context)).toContain('Still Buried in Empty Cans');
    expect(drawnText(context)).toContain('Apartment compatibility: 92%');
    expect(drawnText(context)).toContain('http://localhost:3000/en/');
  });

  it('uses a hidden outcome regular profile for comparison but its hidden id in the filename', async () => {
    const user = userEvent.setup();
    saveOutcome(true);
    renderResult('/zh-CN/result?inv=landlord');

    await user.click(await screen.findByRole('button', { name: '下载结果图 3:4' }));

    expect(downloadClicks[0].download).toBe('yanineko-repeater-standard.png');
    expect(drawnText(renderedCanvases[0].context)).toContain('你们的公寓兼容度：100%');
  });

  it('omits an invalid inviter from the card', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/zh-CN/result?inv=rentPaid');

    await user.click(await screen.findByRole('button', { name: '下载结果图 3:4' }));

    expect(drawnText(renderedCanvases[0].context)).not.toMatch(/\d+%/);
  });

  it('returns safely without downloading or claiming a copy when 2d context is unavailable', async () => {
    const user = userEvent.setup();
    installCanvasDom(false);
    saveOutcome();
    renderResult('/zh-CN/result');

    await user.click(await screen.findByRole('button', { name: '下载结果图 3:4' }));

    expect(renderedCanvases).toHaveLength(0);
    expect(blobCalls).toHaveLength(0);
    expect(downloadClicks).toHaveLength(0);
    expect(createdObjectUrls).toHaveLength(0);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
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
