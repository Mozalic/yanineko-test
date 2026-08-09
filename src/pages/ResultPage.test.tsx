import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const cardMocks = vi.hoisted(() => ({
  drawShareCard: vi.fn(),
  loadCardAssets: vi.fn(),
}));

vi.mock('../share/card', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../share/card')>();
  return {
    ...actual,
    drawShareCard: (...args: Parameters<typeof actual.drawShareCard>) => {
      cardMocks.drawShareCard(...args);
      return actual.drawShareCard(...args);
    },
    loadCardAssets: cardMocks.loadCardAssets,
  };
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
  installClipboard(vi.fn().mockRejectedValue(new Error('clipboard unavailable')));
  installCanvasDom();
  cardMocks.drawShareCard.mockClear();
  cardMocks.loadCardAssets.mockReset();
  cardMocks.loadCardAssets.mockResolvedValue({});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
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
    expect(screen.getByText('差一点就是「今天也在直播社死」')).toBeVisible();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '摆烂度0',
      '上头值0',
      '社交欲1',
      '妈妈力0',
      '刺头度-1',
      '规则感-1',
    ]);

    const primaryActions = screen.getByRole('group', { name: '下载结果图' });
    expect(within(primaryActions).getAllByRole('button').map((button) => button.textContent))
      .toEqual(['下载结果图']);
    expect(screen.getByRole('button', { name: '拉朋友一起摆烂' }))
      .toHaveAttribute('data-action', 'secondary');
    expect(screen.getByRole('link', { name: '再测一次' }))
      .toHaveAttribute('data-action', 'tertiary');
    const decoration = container.querySelector(`img[src="${UI_ASSETS.decor.result}"]`);
    expect(decoration).toHaveAttribute('aria-hidden', 'true');
    fireEvent.error(decoration!);
    expect(container.querySelector(`img[src="${UI_ASSETS.decor.result}"]`)).toBeNull();
    expect(screen.getByRole('heading', { name: '今天也在罐堆里搁浅', level: 1 })).toBeVisible();
    expect(primaryActions).toBeVisible();
  });

  it('renders the normal title, body, why details, runner-up, low clarity and six dimensions', async () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    expect(await screen.findByRole('heading', { name: '今天也在罐堆里搁浅', level: 1 }))
      .toBeInTheDocument();
    expect(screen.getByText(
      '枕头是空罐子，被子是拖延症，今天的活儿全外包给明天的自己。肝早就已读不回，最近连已读都懒得点。等你酒醒那天，账单都学会自己走路了。',
    )).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '为什么是这个结果', level: 2 }))
      .toBeInTheDocument();
    expect(screen.getByText('差一点就是「今天也在直播社死」')).toBeInTheDocument();
    expect(screen.getByText('测不准，你是两种废物拼出来的缝合怪，第二候选就住你身上。'))
      .toBeInTheDocument();
    expect(screen.getByText('六维画像')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '摆烂度0',
      '上头值0',
      '社交欲1',
      '妈妈力0',
      '刺头度-1',
      '规则感-1',
    ]);
  });

  it('starts the six-dimensional profile collapsed', () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    expect(screen.getByText('六维画像').closest('details')).not.toHaveAttribute('open');
  });

  it('shows a disclosure marker and toggles the six-dimensional profile from its summary', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/zh-CN/result');

    const summary = screen.getByText('六维画像');
    const details = summary.closest('details');
    expect(within(summary).getByText('▶')).toHaveAttribute('aria-hidden', 'true');

    await user.click(summary);
    expect(details).toHaveAttribute('open');

    await user.click(summary);
    expect(details).not.toHaveAttribute('open');
  });

  it('renders a hidden title/body without an almost line and compares its retained first profile', async () => {
    saveOutcome(true);
    renderResult('/zh-CN/result?inv=landlord');

    expect(await screen.findByRole('heading', { name: '今天也在复读复读复读', level: 1 }))
      .toBeInTheDocument();
    expect(screen.getByText(
      '十二道题你按着同一个位置一路点到底，手指比脑子先摆烂。楼里那只鹩哥听完你的答案，当场认你当师父，现在整栋楼都在复读同一句废话。',
    )).toBeInTheDocument();
    expect(screen.queryByText(/差一点就是/)).not.toBeInTheDocument();
    expect(screen.queryByText('测不准，你是两种废物拼出来的缝合怪，第二候选就住你身上。'))
      .not.toBeInTheDocument();
    const compare = screen.getByRole('region', { name: '公寓兼容度' });
    expect(within(compare).getByText('你: 今天也在修人又修水管')).toBeInTheDocument();
    expect(within(compare).getByText('Ta: 今天也在修人又修水管')).toBeInTheDocument();
    expect(within(compare).getByText('你们的公寓兼容度：100% 能合租，你们会一起烂到发霉。'))
      .toBeInTheDocument();
  });

  it('localizes an exact high compatibility score and bucket', async () => {
    saveOutcome();
    renderResult('/en/result?inv=yani');

    const compare = await screen.findByRole('region', { name: 'Apartment compatibility' });
    expect(within(compare).getByText('You: Still Nesting in a Pile of Cans')).toBeInTheDocument();
    expect(within(compare).getByText('Them: Still Doing Philosophy in a Smoke Cloud'))
      .toBeInTheDocument();
    expect(within(compare).getByText('Apartment compatibility: 92% Roommate material. You two will rot into the same couch.'))
      .toBeInTheDocument();
  });

  it('ignores an invalid inviter without rendering the raw id and keeps all disclosures', async () => {
    saveOutcome();
    renderResult('/zh-CN/result?inv=hacker&ref=keep');

    await screen.findByRole('heading', { name: '今天也在罐堆里搁浅' });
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

    await screen.findByRole('heading', { name: '今天也在罐堆里搁浅' });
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
      { label: 'Rot level', value: -2 },
      { label: 'Tilt', value: 1 },
      { label: 'Main character', value: 1 },
      { label: 'Mom energy', value: 1 },
      { label: 'Clapback', value: 2 },
      { label: 'Rule brain', value: 1 },
    ]);
  });

  it('uses preview outcome for card assets and filename', async () => {
    const user = userEvent.setup();
    renderResult('/en/result?debug=1&ending=rentPaid');
    await user.click(await screen.findByRole('button', { name: 'Download result card' }));
    expect(cardMocks.loadCardAssets).toHaveBeenCalledWith('rentPaid', 'story');
    expect(downloadClicks[0].download).toBe('yanineko-rentPaid.png');
    expect(cardMocks.drawShareCard.mock.calls[0][1]).toMatchObject({
      outcome: { resultId: 'rentPaid' },
      size: 'story',
    });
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

describe('ResultPage actions', () => {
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

  it('does not claim copied when the invite clipboard write fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('permission denied'));
    installClipboard(writeText);
    saveOutcome();
    renderResult('/zh-CN/result');

    fireEvent.click(screen.getByRole('button', { name: '拉朋友一起摆烂' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('已复制')).not.toBeInTheDocument();
  });

  it('offers exactly one localized result-card button', async () => {
    saveOutcome();
    renderResult('/zh-CN/result');

    const group = await screen.findByRole('group', { name: '下载结果图' });
    expect(within(group).getAllByRole('button')).toHaveLength(1);
    expect(within(group).getByRole('button', { name: '下载结果图' }))
      .toHaveAttribute('data-action', 'primary');
  });

  it('downloads the single 1080 by 1920 result card with a stable filename', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/zh-CN/result');

    await user.click(await screen.findByRole('button', { name: '下载结果图' }));

    expect(renderedCanvases).toHaveLength(1);
    expect(renderedCanvases[0].canvas).toMatchObject({ width: 1080, height: 1920 });
    expect(blobCalls).toHaveLength(1);
    expect(blobCalls[0]).toMatchObject({ type: 'image/png' });
    expect(downloadClicks).toEqual([{
      download: 'yanineko-aru.png',
      href: 'blob:yanineko-card-1',
    }]);
    expect(createdObjectUrls).toHaveLength(1);
    await waitFor(
      () => expect(revokedObjectUrls).toEqual(['blob:yanineko-card-1']),
      { timeout: 2000 },
    );
  });

  it('locks the result-card button while assets load and ignores a concurrent request', async () => {
    let resolveAssets: ((assets: object) => void) | undefined;
    cardMocks.loadCardAssets.mockReturnValueOnce(new Promise((resolve) => {
      resolveAssets = resolve;
    }));
    saveOutcome();
    renderResult('/zh-CN/result');
    const download = await screen.findByRole('button', { name: '下载结果图' });

    act(() => {
      download.click();
      download.click();
    });

    expect(cardMocks.loadCardAssets).toHaveBeenCalledOnce();
    expect(cardMocks.loadCardAssets).toHaveBeenCalledWith('aru', 'story');
    expect(download).toBeDisabled();
    expect(download).toHaveAttribute('aria-busy', 'true');

    resolveAssets?.({});

    await waitFor(() => expect(downloadClicks).toHaveLength(1));
    expect(download).toBeEnabled();
    expect(download).not.toHaveAttribute('aria-busy');
  });

  it('falls back to the required footer content when the asset loader rejects', async () => {
    const user = userEvent.setup();
    cardMocks.loadCardAssets.mockRejectedValueOnce(new Error('images unavailable'));
    saveOutcome();
    renderResult('/en/result');

    await user.click(await screen.findByRole('button', {
      name: 'Download result card',
    }));

    await waitFor(() => expect(downloadClicks).toHaveLength(1));
    expect(drawnText(renderedCanvases[0].context)).toContain('Aru-neko');
    expect(drawnText(renderedCanvases[0].context)).toContain('Still Nesting in a Pile of Cans');
    expect(drawnText(renderedCanvases[0].context)).toContain('Your pillow is a can and today got outsourced');
    expect(drawnText(renderedCanvases[0].context)).toContain('Fictional world with smoking');
    expect(screen.getByRole('button', { name: 'Download result card' })).toBeEnabled();
  });

  it('recovers from encoding failure without disabling invite or restart', async () => {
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
    const download = await screen.findByRole('button', { name: '下载结果图' });

    await user.click(download);

    await waitFor(() => expect(download).toBeEnabled());
    expect(downloadClicks).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '拉朋友一起摆烂' }));
    expect(writeText).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('link', { name: '再测一次' }));
    await waitFor(() => expect(window.location.pathname).toBe('/zh-CN/quiz'));
    expect(window.location.search).toBe('?ref=keep');
  });

  it('uses the configured return URL and limits metadata to the two titles and description', async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_RESULT_CARD_RETURN_URL', 'https://return.example/quiz');
    saveOutcome();
    renderResult('/en/result?inv=yani&ref=keep');

    await user.click(await screen.findByRole('button', {
      name: 'Download result card',
    }));

    const context = renderedCanvases[0].context;
    expect(context.calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1920],
      fillStyle: '#74745E',
    });
    expect(cardMocks.drawShareCard.mock.calls[0][1]).toMatchObject({
      size: 'story',
      url: 'https://return.example/quiz',
    });
    expect(drawnText(context)).toContain('Aru-neko');
    expect(drawnText(context)).toContain('Still Nesting in a Pile of Cans');
    expect(drawnText(context)).toContain('Your pillow is a can and today got outsourced');
    expect(drawnText(context)).not.toContain('Apartment compatibility');
    expect(drawnText(context)).not.toContain('https://return.example/quiz');
  });

  it('uses the current locale homepage when the return URL configuration is blank', async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_RESULT_CARD_RETURN_URL', '   ');
    saveOutcome();
    renderResult('/ja-JP/result');

    await user.click(await screen.findByRole('button', { name: '結果画像を保存' }));

    expect(cardMocks.drawShareCard.mock.calls[0][1]).toMatchObject({
      url: 'http://localhost:3000/ja-JP/',
    });
  });

  it('uses the hidden result id in the single filename and omits comparison metadata', async () => {
    const user = userEvent.setup();
    saveOutcome(true);
    renderResult('/zh-CN/result?inv=landlord');

    await user.click(await screen.findByRole('button', { name: '下载结果图' }));

    expect(downloadClicks[0].download).toBe('yanineko-repeater.png');
    expect(drawnText(renderedCanvases[0].context)).not.toContain('公寓兼容度');
  });

  it('omits an invalid inviter from the card', async () => {
    const user = userEvent.setup();
    saveOutcome();
    renderResult('/zh-CN/result?inv=rentPaid');

    await user.click(await screen.findByRole('button', { name: '下载结果图' }));

    expect(drawnText(renderedCanvases[0].context)).not.toMatch(/\d+%/);
  });

  it('returns safely without downloading or claiming a copy when 2d context is unavailable', async () => {
    const user = userEvent.setup();
    installCanvasDom(false);
    saveOutcome();
    renderResult('/zh-CN/result');

    await user.click(await screen.findByRole('button', { name: '下载结果图' }));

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
    expect(screen.getByRole('group', { name: '房租到期，钱包比脸还干净，先干嘛？' }))
      .toBeInTheDocument();
  });
});
