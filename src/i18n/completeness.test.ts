import { describe, expect, it } from 'vitest';

import { scoreQuiz } from '../core/score';
import { LOCALES, MESSAGES, type Locale } from './index';

const CORE_SAMPLES: Partial<Record<Locale, Record<string, string>>> = {
  'zh-TW': {
    'app.title': '今天也在擺爛',
    'app.tagline': '廢宅公寓生存測驗：12 題測出你是哪種活法',
    'app.disclaimer.age':
      '本測驗含吸菸、飲酒、藥物濫用與低俗笑料等虛構內容，建議年滿 18 歲再遊玩。',
    'home.languageNavigation': '語言選擇',
    'quiz.finish': '看我會住進哪一間',
    'result.yani.title': '今天也在菸灰缸旁哲學',
    'result.aru.title': '今天也在杯子堆裡',
    'result.imoko.title': '今天也在罵著幫忙',
    'result.landlord.title': '今天也在收房租',
    'share.hashtags': '#今天也在擺爛 #廢宅公寓測驗',
    'compare.low': '你會被趕出去。',
    'compare.mid': '勉強能當鄰居。',
    'compare.high': '可以合租，試試吧。',
  },
  'ja-JP': {
    'app.title': '今日もダメ人間',
    'app.tagline': 'ダメ人間アパート診断：12問であなたの生き方がバレる',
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
    'q.q1.text': '家賃日。財布は一つのことにしか使えない？',
    'q.q1.a': '先に家賃。今夜はノックに怯えない',
    'q.q1.b': '欲しい物を買う。明日の自分に任せる',
    'q.q1.c': 'グループで既読スルー、誰かが言い出すまで待つ',
    'q.q1.d': '大家に交渉。労働と期日で延期をもらう',
    'result.yani.title': '今日も灰皿のそばで哲学',
    'result.yani.body':
      '生活は一時ファイル。ハマった物だけは絶対消さない。ボロボロなのも本当、しぶとく生きてるのも本当。たまには窓を開けよう。',
    'result.yani.short': '生活は一時ファイル。でも生きてる。',
    'result.yaku.title': '今日もひっそり後輩',
    'result.hame.title': '今日も配信やめられない',
    'result.kansai.title': '今日もスベっても喋る',
    'result.aru.title': '今日も缶に埋もれてる',
    'result.imoko.title': '今日も文句言いつつ世話焼き',
    'result.tatsuro.title': '今日も締切と煙の中',
    'result.landlord.title': '今日も家賃回収',
    'result.noSmokingDay.title': '今日も世界禁煙デーで換気',
    'result.rentPaid.title': '今日も家賃をちゃんと払う',
    'result.repeater.title': '今日もリピート中',
    'result.almost': 'あと少しで「{second}」だった',
    'share.template': 'アパート診断やったら「{title}」でした。',
    'share.hashtags': '#今日もダメ人間 #ダメ人間アパート診断',
    'compare.score': 'アパート相性：{p}%',
    'compare.low': '追い出されます。',
    'compare.mid': 'ギリギリ隣人ならOK。',
    'compare.high': 'ルームシェアいけます。',
  },
  en: {
    'app.title': 'Still Trashy Today',
    'app.tagline': 'Beastfolk Apartment Survival Quiz: 12 questions to expose how you live',
    'app.start': 'Start',
    'app.continue': 'Continue',
    'app.restart': 'Retake',
    'app.disclaimer.age':
      'Fictional world with smoking, drinking, medication misuse and crude jokes. 18+ recommended.',
    'home.languageNavigation': 'Language selection',
    'app.disclaimer.health':
      'Smoking, excessive drinking and medication misuse harm your health. We never ask about your real habits.',
    'app.disclaimer.fan':
      'Unofficial fan-made quiz for fun. Not a psychological or medical assessment.',
    'quiz.progress': 'Question {n} of {total}',
    'quiz.prev': 'Back',
    'quiz.next': 'Next',
    'quiz.finish': 'Show me my room',
    'q.q1.text': 'Rent day. Your wallet covers exactly one thing?',
    'q.q1.a': 'Pay rent first. No door-knocking tonight',
    'q.q1.b': 'Buy the thing. Tomorrow-me will figure it out',
    'q.q1.c': 'Play dead in the group chat',
    'q.q1.d': 'Negotiate with the landlord: labor for time',
    'result.yani.title': 'Still Philosophizing by the Ashtray',
    'result.yani.body':
      'Your life is a temp file — only your obsessions never get cleaned up. The mess is real, and so is the stubborn will to live. Open a window sometimes.',
    'result.yani.short': "Life is a temp file, but I'm still here.",
    'result.yaku.title': 'Still Quietly Tagging Along',
    'result.hame.title': 'Still Not Ending the Stream',
    'result.kansai.title': 'Still Saving the Dead Chat',
    'result.aru.title': 'Still Buried in Empty Cans',
    'result.imoko.title': 'Still Scolding While Helping',
    'result.tatsuro.title': 'Still Racing the Deadline',
    'result.landlord.title': 'Still Collecting the Rent',
    'result.noSmokingDay.title': 'Still Airing Out on World No Tobacco Day',
    'result.rentPaid.title': 'Still Paying Rent on Time',
    'result.repeater.title': 'Still on Repeat',
    'result.almost': 'One step away from "{second}"',
    'share.template': 'Took the apartment quiz — I\'m "{title}".',
    'share.hashtags': '#StillTrashyToday #ApartmentQuiz',
    'compare.score': 'Apartment compatibility: {p}%',
    'compare.low': "You'd get evicted.",
    'compare.mid': 'Barely neighbor material.',
    'compare.high': 'Roommate material. Go for it.',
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
