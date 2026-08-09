import { describe, expect, it } from 'vitest';
import { scoreQuiz } from '../core/score';
import { buildInviteUrl, buildShareText } from './text';

const NORMAL = new Date('2026-08-04T12:00:00+08:00');
const MIXED = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];

function normalOutcome() {
  return scoreQuiz([...MIXED], NORMAL);
}

function hiddenOutcome() {
  return scoreQuiz(Array(12).fill(0), NORMAL);
}

describe('buildShareText', () => {
  it('builds the exact zh-CN normal share text in the required order', () => {
    const text = buildShareText('zh-CN', normalOutcome(), 'https://x.test/zh-CN/');

    expect(text).toBe(
      '测了废宅公寓，我是「今天也在喝烂醉」。 喝死拉倒，醒了继续喝。 ' +
        '差一点就是「今天也在卖笑」 https://x.test/zh-CN/ ' +
        '#今天也在摆烂 #废宅公寓测试',
    );
    expect(text).not.toMatch(/\{(?:title|second)\}/);
  });

  it.each([
    [
      'zh-TW' as const,
      'https://x.test/zh-TW/',
      '測了廢宅公寓，我是「今天也在喝爛醉」。 喝死拉倒，醒了繼續喝。 ' +
        '差一點就是「今天也在賣笑」 https://x.test/zh-TW/ ' +
        '#今天也在擺爛 #廢宅公寓測驗',
    ],
    [
      'ja-JP' as const,
      'https://x.test/ja-JP/',
      'アパート診断やったら「今日も泥酔」でした。 ' +
        '飲んで死ね。目が覚めたらまた飲め。 ' +
        'あと少しで「今日も笑い売り」だった https://x.test/ja-JP/ ' +
        '#今日もダメ人間 #ダメ人間アパート診断',
    ],
    [
      'en' as const,
      'https://x.test/en/',
      'Took the trash apartment test. I\'m "Still Shitfaced Today". ' +
        'Drink till you die. Wake up, drink again. ' +
        'You were this close to being "Still Selling Smiles Today" https://x.test/en/ ' +
        '#StillTrashyToday #TrashApartmentTest',
    ],
  ])('builds deterministic literal %s output', (locale, url, expected) => {
    expect(buildShareText(locale, normalOutcome(), url)).toBe(expected);
  });

  it('uses hidden title and short copy while omitting the almost line', () => {
    const text = buildShareText('zh-CN', hiddenOutcome(), 'https://x.test/zh-CN/');

    expect(text).toBe(
      '测了废宅公寓，我是「今天也在复读」。 复读机，稳定得像个傻子。 ' +
        'https://x.test/zh-CN/ #今天也在摆烂 #废宅公寓测试',
    );
    expect(text).not.toContain('差一点');
    expect(text).not.toMatch(/\{(?:title|second)\}/);
  });
});

describe('buildInviteUrl', () => {
  it('uses the retained first regular result for a hidden outcome', () => {
    const outcome = hiddenOutcome();

    expect(outcome).toMatchObject({ resultId: 'repeater', first: 'landlord' });
    expect(buildInviteUrl('https://x.test', 'zh-CN', outcome)).toBe(
      'https://x.test/zh-CN/?inv=landlord',
    );
  });

  it('builds a locale path and encoded query for a normal outcome', () => {
    const url = buildInviteUrl('https://x.test', 'ja-JP', normalOutcome());
    const parsed = new URL(url);

    expect(url).toBe('https://x.test/ja-JP/?inv=aru');
    expect(parsed.pathname).toBe('/ja-JP/');
    expect([...parsed.searchParams]).toEqual([['inv', 'aru']]);
  });

  it('normalizes a trailing origin slash without adding a double slash', () => {
    const url = buildInviteUrl('https://x.test/', 'en', normalOutcome());

    expect(url).toBe('https://x.test/en/?inv=aru');
    expect(url).not.toContain('x.test//');
  });
});

it('does not mutate the input outcome', () => {
  const outcome = normalOutcome();
  const before = structuredClone(outcome);

  buildShareText('en', outcome, 'https://x.test/en/');
  buildInviteUrl('https://x.test', 'en', outcome);

  expect(outcome).toEqual(before);
});
