import { describe, expect, it } from 'vitest';

import { scoreQuiz } from '../core/score';
import { LOCALES, MESSAGES, type Locale } from './index';

const CORE_SAMPLES: Partial<Record<Locale, Record<string, string>>> = {
  'zh-TW': {
    'app.title': '今天也在擺爛',
    'app.tagline': '廢宅公寓生存測驗：12 題測出你是哪種擺爛法',
    'app.disclaimer.age':
      '本測驗含吸菸、飲酒、藥物濫用與低俗笑料等虛構內容，建議年滿 18 歲再遊玩。',
    'home.languageNavigation': '語言選擇',
    'quiz.finish': '看我會住進哪一間',
    'result.yani.title': '今天也在菸灰缸旁等死',
    'result.aru.title': '今天也在喝爛醉',
    'result.imoko.title': '今天也在當老媽子',
    'result.landlord.title': '今天也在當吸血鬼',
    'share.hashtags': '#今天也在擺爛 #廢宅公寓測驗',
    'compare.low': '你會被連夜趕出去。',
    'compare.mid': '勉強能當鄰居，別合租。',
    'compare.high': '可以合租，建議先簽生死狀。',
  },
  'ja-JP': {
    'app.title': '今日もダメ人間',
    'app.tagline': 'ダメ人間アパート診断：12問であなたのダメ加減がバレる',
    'app.start': '診断スタート',
    'app.continue': '続きから',
    'app.restart': 'もう一回',
    'app.disclaimer.age':
      '喫煙・飲酒・薬物乱用・下品なネタを含むフィクションです。18歳以上推奨。',
    'home.languageNavigation': '言語選択',
    'app.disclaimer.health':
      '喫煙・過度の飲酒・薬物の乱用は健康に害を及ぼします。実際の使用状況は質問しません。',
    'app.disclaimer.fan':
      '非公式のファンメイド診断です。心理・医学的診断ではありません。',
    'quiz.progress': '{n} / {total} 問目',
    'quiz.prev': '戻る',
    'quiz.next': '次へ',
    'quiz.finish': 'どの部屋に住むか見る',
    'q.q1.text': '家賃の催促が来た。財布はスカスカのタバコの箱みたい。一つにしか使えない？',
    'q.q1.a': '先に家賃。今夜は橋の下で寝なくて済む（払った後は風でも飲んでろ）',
    'q.q1.b': 'タバコと酒と薬を買う。死んで金を残す方が損だ',
    'q.q1.c': 'グループで既読スルー。大家と俺、どっちが先に限界来るか勝負',
    'q.q1.d': '大家と交渉。トイレ掃除や水道修理で期限を稼ぐ',
    'result.yani.title': '今日も灰皿のそばで死に待ち',
    'result.yani.body':
      'お前の肺は人生より真っ黒だ。部屋は殺人現場みたいに散らかり、灰皿は凶器になるレベル。一日三本、肺癌確定。早死にした方がマシ。少なくとも家賃は払わなくて済む。',
    'result.yani.short': '肺が真っ黒。死んだ方がマシ。',
    'result.yaku.title': '今日も薬でハイ',
    'result.hame.title': '今日も笑い売り',
    'result.kansai.title': '今日もクソネタを撒く',
    'result.aru.title': '今日も泥酔',
    'result.imoko.title': '今日もお母さん気取り',
    'result.tatsuro.title': '今日も締切を破る',
    'result.landlord.title': '今日も吸血鬼',
    'result.noSmokingDay.title': '今日も世界禁煙デーで破戒',
    'result.rentPaid.title': '今日も家賃をちゃんと払う',
    'result.repeater.title': '今日もリピート中',
    'result.almost': 'あと少しで「{second}」だった',
    'share.template': 'アパート診断やったら「{title}」でした。',
    'share.hashtags': '#今日もダメ人間 #ダメ人間アパート診断',
    'compare.score': 'アパート相性：{p}%',
    'compare.low': '夜逃げレベルで追い出されます。',
    'compare.mid': 'ギリギリ隣人ならOK。ルームシェアは無理。',
    'compare.high': 'ルームシェアいけます。まずは遺言書を書いてから。',
  },
  en: {
    'app.title': 'Still Trashy Today',
    'app.tagline': 'Trash Apartment Survival Test: 12 questions to find out which kind of mess you are',
    'app.start': 'Start test',
    'app.continue': 'Continue last time',
    'app.restart': 'Take it again',
    'app.disclaimer.age':
      'Fictional world with smoking, drinking, medication misuse and crude jokes. 18+ recommended.',
    'home.languageNavigation': 'Language selection',
    'app.disclaimer.health':
      'Smoking, excessive drinking and medication misuse harm your health. We never ask about your real habits.',
    'app.disclaimer.fan':
      'Unofficial fan-made quiz for fun. Not a psychological or medical assessment.',
    'quiz.progress': 'Question {n} / {total}',
    'quiz.prev': 'Previous',
    'quiz.next': 'Next',
    'quiz.finish': 'Show me my room',
    'q.q1.text': "Rent's due and your wallet's emptier than your fridge. You can only afford one thing. Pick?",
    'q.q1.a': "Pay rent first — at least you won't sleep under a bridge tonight (even if you'll be eating air after)",
    'q.q1.b': 'Buy smokes, booze and pills. Dying with money left in the bank is the real loss',
    'q.q1.c': "Ghost the landlord in the group chat. Let's see who cracks first, them or me",
    'q.q1.d': 'Negotiate with the landlord — offer to unclog toilets and fix pipes for a few extra days',
    'result.yani.title': 'Still Dying Next to the Ashtray Today',
    'result.yani.body':
      "Your lungs are blacker than your life. Your room's a crime scene and your ashtray's full enough to use as a brick. Three packs a day, lung cancer booked. Dying early's a blessing — at least you won't have to pay rent.",
    'result.yani.short': "Lungs blacker than your soul. Death's a relief.",
    'result.yaku.title': 'Still High on Pills Today',
    'result.hame.title': 'Still Selling Smiles Today',
    'result.kansai.title': 'Still Spitting Cringe Memes Today',
    'result.aru.title': 'Still Shitfaced Today',
    'result.imoko.title': 'Still Playing Mom Today',
    'result.tatsuro.title': 'Still Missing Deadlines Today',
    'result.landlord.title': 'Still a Bloodsucker Today',
    'result.noSmokingDay.title': 'Still Breaking No-Smoking Day Today',
    'result.rentPaid.title': 'Still Paying Rent on Time Today',
    'result.repeater.title': 'Still on Repeat Today',
    'result.almost': 'You were this close to being "{second}"',
    'share.template': 'Took the trash apartment test. I\'m "{title}".',
    'share.hashtags': '#StillTrashyToday #TrashApartmentTest',
    'compare.score': 'Your apartment compatibility: {p}%',
    'compare.low': "You'll get kicked out overnight.",
    'compare.mid': "Barely okay as neighbors. Don't room together.",
    'compare.high': 'You could room together. Sign a death waiver first.',
  },
};

function placeholderNames(value: string): string[] {
  return [...value.matchAll(/\{([^{}]+)\}/g)].map((match) => match[1]).sort();
}

describe('locale completeness', () => {
  it('mentions medication misuse in the adult-content notice', () => {
    expect(LOCALES.map((locale) => MESSAGES[locale]['app.disclaimer.age'])).toEqual([
      '本测试含吸烟、饮酒、药物滥用与低俗笑料等虚构内容，建议年满 18 岁再游玩。',
      '本測驗含吸菸、飲酒、藥物濫用與低俗笑料等虛構內容，建議年滿 18 歲再遊玩。',
      '喫煙・飲酒・薬物乱用・下品なネタを含むフィクションです。18歳以上推奨。',
      'Fictional world with smoking, drinking, medication misuse and crude jokes. 18+ recommended.',
    ]);
  });

  it('warns about medication misuse alongside smoking and excessive drinking', () => {
    expect(LOCALES.map((locale) => MESSAGES[locale]['app.disclaimer.health'])).toEqual([
      '吸烟、过量饮酒和滥用药物有害健康。本测试不会询问你的真实使用情况。',
      '吸菸、過量飲酒和藥物濫用有害健康。本測驗不會詢問你的真實使用情況。',
      '喫煙・過度の飲酒・薬物の乱用は健康に害を及ぼします。実際の使用状況は質問しません。',
      'Smoking, excessive drinking and medication misuse harm your health. We never ask about your real habits.',
    ]);
  });

  it('has exactly the same 165 message IDs in every locale', () => {
    const base = Object.keys(MESSAGES['zh-CN']).sort();
    expect(base).toHaveLength(165);

    for (const locale of LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort(), locale).toEqual(base);
    }
  });

  it('has no blank or whitespace-only values', () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(MESSAGES[locale])) {
        expect(value.trim().length, `${locale}:${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('preserves placeholder names and multiplicity for every message', () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(MESSAGES['zh-CN'])) {
        expect(placeholderNames(MESSAGES[locale][key]), `${locale}:${key}`).toEqual(
          placeholderNames(value),
        );
      }
    }
  });

  it('uses real non-zh-CN catalogs instead of aliases', () => {
    for (const locale of LOCALES.filter((locale) => locale !== 'zh-CN')) {
      expect(MESSAGES[locale], locale).not.toBe(MESSAGES['zh-CN']);
    }
  });

  it('matches every binding locale sample in the approved plan', () => {
    for (const [locale, samples] of Object.entries(CORE_SAMPLES)) {
      for (const [key, expected] of Object.entries(samples)) {
        expect(MESSAGES[locale as Locale][key], `${locale}:${key}`).toBe(expected);
      }
    }
  });
});

describe('cross-locale result consistency', () => {
  it('keeps locale and localized copy out of scoring inputs and Outcome', () => {
    expect(scoreQuiz).toHaveLength(2);

    const outcome = scoreQuiz(
      [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1],
      new Date('2026-08-04T12:00:00+08:00'),
    );

    expect(outcome).not.toHaveProperty('locale');
    expect(JSON.stringify(outcome)).not.toMatch(/今天|今日|Still|Trashy|哲学|Philosophizing/);
  });
});
