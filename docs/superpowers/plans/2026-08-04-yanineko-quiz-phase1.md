# 《今天也在摆烂：废宅公寓生存测试》一期实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现一个纯静态四语言娱乐测试网页：12 题 6 维计分、8 常规 + 3 隐藏结局、双主题切换、分享卡（标准/故事版）、邀请对比等全部 P0/P1 传播功能。

**Architecture:** 纯静态 SPA。核心计分是无副作用纯函数（输入答案数组 + 提交时间 → 结果对象），内容配置（分数/画像/隐藏标签）与语言文案（稳定消息 ID 的 JSON）严格分离，UI 层只消费两者。主题用 CSS 变量切换，分享图用 Canvas 本地生成，数据只存 localStorage。

**Tech Stack:** React 18 + TypeScript + Vite + Zustand + react-router-dom + Vitest + @testing-library/react

## Approved execution corrections

以下修正已由用户批准，在受影响任务正文完成同步更新前优先于后文：

- 内容分级为 **18+**；所有日期型规则使用 **Asia/Shanghai** 时区。
- Task 9 必须先出现由缺失翻译导致的真实 RED，再补齐 zh-TW、ja-JP、en 的完整翻译。
- Task 10/11 分离草稿 hydration 与结果 hydration；reset 必须清除旧结果。
- Task 13 创建最小可运行的 `ResultPage` 占位页，避免结果路由悬空。
- 邀请参数必须在 home → quiz → result 全链路保留；隐藏结局参与邀请时使用其对应的首个常规结果。
- 兼容度范围固定为 **0..100**。
- 首页和结果页都必须显示 18+、吸烟/饮酒有害健康、非官方同人三条免责声明；分享卡也必须包含这三条。
- 平衡检查使用 20,000 次 smoke、500,000 次 CI，并生成穷举 `4^12` 路径的 release 报告。
- 本机以 PowerShell 兼容命令为准，不使用仅适用于 Bash 的命令写法。

## Global Constraints

- 应用代码全部放在 `app/` 目录下（仓库根含 planning/ 与 reference/，不要混入）
- `reference/` 是只读研究输入，**任何第三方文件不得复制进 `app/` 或构建产物**
- 所有题目和结果文案原创，不翻写参考站原句
- 多语言内容一律使用稳定消息 ID；**禁止把任何语言的文案硬编码进计分逻辑**
- 相同答案序列在四语言（zh-CN / zh-TW / ja-JP / en）必须返回同一结果 ID
- 计分器必须是纯函数：输入只有答案索引数组、提交时间、版本号
- 六维范围 -2..+2；结果 ID 固定为 `yani/yaku/hame/kansai/aru/imoko/tatsuro/landlord`；隐藏 ID 固定为 `noSmokingDay/rentPaid/repeater`
- 首页与结果页必须含 18+、健康（吸烟/饮酒有害健康）、非官方同人三条提示
- 这是娱乐测试，任何文案不得写成心理/医学诊断结论
- 单选用原生 `<input type="radio">` + `<fieldset>/<legend>`；触控目标 ≥ 44×44px；颜色不是唯一状态提示；支持 `prefers-reduced-motion`
- 无后端、无账号、无埋点；数据只存浏览器 localStorage
- 提交信息用 conventional commits（feat/test/chore），每个任务至少一次提交

## 文件结构总览

```
app/
├── package.json / vite.config.ts / vitest.config.ts / tsconfig.json
├── index.html
├── scripts/balance.md            # 平衡报告运行说明（脚本本体在 src/core/balance.ts）
└── src/
    ├── main.tsx                  # 入口 + 路由
    ├── App.tsx                   # 路由表（/:locale/ 前缀）
    ├── core/
    │   ├── types.ts              # 维度/结果/结局类型（Task 2）
    │   ├── questions.ts          # 12 题分数配置 + responsible 标记（Task 2）
    │   ├── results.ts            # 8 角色六维画像（Task 3）
    │   ├── scoring.ts            # 累加 + 理论区间 + 标准化（Task 4）
    │   ├── match.ts              # 曼哈顿距离 + 平局 + 清晰度（Task 5）
    │   ├── hidden.ts             # 3 个隐藏结局判定（Task 6）
    │   ├── score.ts              # scoreQuiz() 总入口（Task 7）
    │   ├── compare.ts            # 公寓兼容度（Task 15）
    │   └── balance.ts            # 固定种子分布模拟（Task 16）
    ├── i18n/
    │   ├── index.ts              # t() / detectLocale() / 完整性校验（Task 8）
    │   └── messages/{zh-CN,zh-TW,ja-JP,en}.json   （Task 8、9）
    ├── store/
    │   ├── quizStore.ts          # 答题状态 + 提交（Task 11）
    │   └── themeStore.ts         # 双主题 + 彩蛋解锁（Task 12）
    ├── utils/
    │   ├── storage.ts            # 带 schemaVersion 的 localStorage（Task 10）
    │   └── format.ts             # {name} 插值（Task 8）
    ├── share/
    │   ├── text.ts               # 短版文案 + 标签 + 邀请链接（Task 14）
    │   └── card.ts               # Canvas 分享卡（标准/故事/对比）（Task 17）
    ├── theme/themes.css          # 两套 CSS 变量 + reduced-motion（Task 12）
    └── pages/
        ├── HomePage.tsx          # （Task 13）
        ├── QuizPage.tsx          # （Task 13）
        └── ResultPage.tsx        # （Task 15）
```

---

### Task 1: 项目脚手架与测试环境

**Files:**
- Create: `app/`（Vite react-ts 模板）、`app/vitest.config.ts`、根 `.gitignore`
- Test: `app/src/smoke.test.ts`

**Interfaces:**
- Produces: 可运行的 `npm run dev` / `npm test`；后续所有任务在 `app/` 下工作

- [ ] **Step 1: 初始化 git 与 .gitignore（仓库根）**

```bash
cd /d/Project/Codex/Yanineko
git init
printf 'node_modules/\ndist/\nreference/\n.DS_Store\n' > .gitignore
```

`reference/` 含第三方素材，必须排除在版本库外。

- [ ] **Step 2: 创建 Vite 项目并安装依赖**

```bash
cd /d/Project/Codex/Yanineko
npm create vite@latest app -- --template react-ts
cd app
npm install
npm install zustand react-router-dom
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

- [ ] **Step 3: 配置 vitest**

创建 `app/vitest.config.ts`：

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
```

在 `app/package.json` 的 scripts 中加入 `"test": "vitest run"`。

- [ ] **Step 4: 写冒烟测试并运行**

创建 `app/src/smoke.test.ts`：

```ts
import { describe, it, expect } from 'vitest';

describe('smoke', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2);
  });
});
```

Run: `npm test`  Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd /d/Project/Codex/Yanineko
git add .gitignore app
git commit -m "chore: scaffold vite react-ts app with vitest"
```

---

### Task 2: 核心类型与 12 题分数配置

**Files:**
- Create: `app/src/core/types.ts`、`app/src/core/questions.ts`
- Test: `app/src/core/questions.test.ts`

**Interfaces:**
- Produces: `DIMS`、`DimId`、`Scores`、`RESULT_IDS`、`ResultId`、`HiddenId`、`Clarity`、`Outcome`、`QUESTIONS: QuestionConfig[]`

- [ ] **Step 1: 写类型定义**

创建 `app/src/core/types.ts`：

```ts
export const DIMS = ['D', 'F', 'E', 'C', 'B', 'O'] as const;
export type DimId = (typeof DIMS)[number];
export type Scores = Record<DimId, number>;

export interface OptionConfig {
  scores: Partial<Scores>;
  /** 被标记为"负责收尾"的选项，用于 rentPaid 隐藏结局 */
  responsible?: boolean;
}
export interface QuestionConfig {
  id: string; // 'q1'..'q12'，同时是 i18n 消息 ID 前缀
  options: [OptionConfig, OptionConfig, OptionConfig, OptionConfig];
}

export const RESULT_IDS = [
  'yani', 'yaku', 'hame', 'kansai', 'aru', 'imoko', 'tatsuro', 'landlord',
] as const;
export type ResultId = (typeof RESULT_IDS)[number];
export type HiddenId = 'noSmokingDay' | 'rentPaid' | 'repeater';
export type Clarity = 'high' | 'medium' | 'low';

export interface Outcome {
  resultId: ResultId | HiddenId;
  hidden: HiddenId | null;
  first: ResultId;
  second: ResultId;
  firstDistance: number;
  gap: number;
  clarity: Clarity;
  raw: Scores;
  normalized: Scores;
  version: string;
}
```

- [ ] **Step 2: 写失败测试**

创建 `app/src/core/questions.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { QUESTIONS } from './questions';
import { DIMS } from './types';

describe('QUESTIONS config', () => {
  it('has 12 questions with 4 options each', () => {
    expect(QUESTIONS).toHaveLength(12);
    QUESTIONS.forEach((q, i) => {
      expect(q.id).toBe(`q${i + 1}`);
      expect(q.options).toHaveLength(4);
    });
  });

  it('every score touches a valid dim with magnitude 1 or 2', () => {
    for (const q of QUESTIONS)
      for (const o of q.options)
        for (const [dim, v] of Object.entries(o.scores)) {
          expect(DIMS).toContain(dim);
          expect([1, 2]).toContain(Math.abs(v!));
        }
  });

  it('has exactly 11 responsible options', () => {
    const n = QUESTIONS.flatMap((q) => q.options).filter((o) => o.responsible).length;
    expect(n).toBe(11);
  });
});
```

Run: `npm test` Expected: FAIL（questions 模块不存在）

- [ ] **Step 3: 写题目配置（分数与策划书 INTEGRATED_PLAN.md 完全一致）**

创建 `app/src/core/questions.ts`：

```ts
import type { QuestionConfig } from './types';

export const QUESTIONS: QuestionConfig[] = [
  { id: 'q1', options: [
    { scores: { D: -2, O: 2 }, responsible: true },
    { scores: { D: 2, F: 2, O: -1 } },
    { scores: { D: 1, E: -2, B: -1 } },
    { scores: { C: 1, B: 1, O: 1 } },
  ]},
  { id: 'q2', options: [
    { scores: { D: 1, O: 1 } },
    { scores: { D: 2, B: -1 } },
    { scores: { C: -1, E: 1, O: 1 } },
    { scores: { D: -1, F: 1, O: 2 }, responsible: true },
  ]},
  { id: 'q3', options: [
    { scores: { E: 2, B: 1 } },
    { scores: { E: 1, F: 1 } },
    { scores: { E: -2, D: 1 } },
    { scores: { C: 2, E: -1 } },
  ]},
  { id: 'q4', options: [
    { scores: { D: -2, O: 2 }, responsible: true },
    { scores: { D: 1, F: 1 } },
    { scores: { C: -1, E: 1 } },
    { scores: { B: 1, O: 1 } },
  ]},
  { id: 'q5', options: [
    { scores: { C: 1, D: -1, O: 2 }, responsible: true },
    { scores: { B: 2, O: 1 } },
    { scores: { E: -2, O: 1 } },
    { scores: { C: 2, E: 1 } },
  ]},
  { id: 'q6', options: [
    { scores: { F: 2, B: 1 } },
    { scores: { E: 2, B: 2 } },
    { scores: { D: -1, E: -1, O: 2 }, responsible: true },
    { scores: { E: 2, F: 1, O: -1 } },
  ]},
  { id: 'q7', options: [
    { scores: { F: -1, O: 2 }, responsible: true },
    { scores: { C: 2, B: 1 } },
    { scores: { D: 1, F: 2 } },
    { scores: { E: -1, B: 2 } },
  ]},
  { id: 'q8', options: [
    { scores: { D: -1, O: 2 }, responsible: true },
    { scores: { C: -1, E: 1 } },
    { scores: { D: 2, F: -1 } },
    { scores: { D: 1, E: 2, O: 1 } },
  ]},
  { id: 'q9', options: [
    { scores: { D: -1, O: 2 }, responsible: true },
    { scores: { D: 2, O: 1 } },
    { scores: { C: -1, E: 1, O: 1 } },
    { scores: { E: 2, F: 1, B: 1 } },
  ]},
  { id: 'q10', options: [
    { scores: { C: 2, B: 1, O: 2 }, responsible: true },
    { scores: { B: 2, O: 1 } },
    { scores: { C: 1, E: -2 } },
    { scores: { D: 1, E: 2 } },
  ]},
  { id: 'q11', options: [
    { scores: { D: 2, F: -1 } },
    { scores: { D: -1, C: 1, O: 2 }, responsible: true },
    { scores: { F: 2, O: -1 } },
    { scores: { C: 1, E: 2 } },
  ]},
  { id: 'q12', options: [
    { scores: { F: 1 } },
    { scores: { C: 1, E: 2 } },
    { scores: { F: -1, O: 2 }, responsible: true },
    { scores: { D: 2 } },
  ]},
];
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test` Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/core/types.ts app/src/core/questions.ts app/src/core/questions.test.ts
git commit -m "feat: core types and 12-question score config"
```

---

### Task 3: 8 个角色六维画像

**Files:**
- Create: `app/src/core/results.ts`
- Test: `app/src/core/results.test.ts`

**Interfaces:**
- Produces: `RESULT_PROFILES: Record<ResultId, Scores>`

- [ ] **Step 1: 写失败测试**

创建 `app/src/core/results.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { RESULT_PROFILES } from './results';
import { RESULT_IDS, DIMS } from './types';

describe('RESULT_PROFILES', () => {
  it('covers all 8 results with all 6 dims in [-2,2]', () => {
    expect(Object.keys(RESULT_PROFILES).sort()).toEqual([...RESULT_IDS].sort());
    for (const p of Object.values(RESULT_PROFILES))
      for (const d of DIMS) {
        expect(p[d]).toBeGreaterThanOrEqual(-2);
        expect(p[d]).toBeLessThanOrEqual(2);
        expect(Number.isInteger(p[d])).toBe(true);
      }
  });
  it('all profiles are distinct', () => {
    const keys = Object.values(RESULT_PROFILES).map((p) => JSON.stringify(p));
    expect(new Set(keys).size).toBe(8);
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 写画像配置（与策划书一致）**

创建 `app/src/core/results.ts`：

```ts
import type { ResultId, Scores } from './types';

export const RESULT_PROFILES: Record<ResultId, Scores> = {
  yani:     { D: 2,  F: 2,  E: 0,  C: -2, B: 0, O: -2 },
  yaku:     { D: 0,  F: 2,  E: -1, C: -1, B: 0, O: -1 },
  hame:     { D: 0,  F: 1,  E: 2,  C: -1, B: 1, O: -1 },
  kansai:   { D: 0,  F: 0,  E: 2,  C: 0,  B: 1, O: 0 },
  aru:      { D: 2,  F: 2,  E: 1,  C: -1, B: 0, O: -2 },
  imoko:    { D: -2, F: 1,  E: 1,  C: 2,  B: 2, O: 2 },
  tatsuro:  { D: 1,  F: 2,  E: 0,  C: 0,  B: 1, O: -1 },
  landlord: { D: -2, F: -1, E: -1, C: 2,  B: 2, O: 2 },
};
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/core/results.ts app/src/core/results.test.ts
git commit -m "feat: 8 result profiles"
```

---

### Task 4: 原始分累加与标准化

**Files:**
- Create: `app/src/core/scoring.ts`
- Test: `app/src/core/scoring.test.ts`

**Interfaces:**
- Consumes: `QUESTIONS`、`DIMS`、`Scores`
- Produces: `zeroScores(): Scores`、`accumulate(answers: number[]): Scores`、`dimRange(dim: DimId): {min:number;max:number}`、`normalize(raw: Scores): Scores`

- [ ] **Step 1: 写失败测试（含手算样例）**

创建 `app/src/core/scoring.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { accumulate, dimRange, normalize, zeroScores } from './scoring';
import { DIMS } from './types';

describe('accumulate', () => {
  it('all-A path matches hand-computed raw scores', () => {
    // 手算：Q1A..Q12A 的各维合计
    expect(accumulate(Array(12).fill(0))).toEqual({ D: -4, F: 1, E: 2, C: 3, B: 3, O: 15 });
  });
  it('rejects wrong answer length', () => {
    expect(() => accumulate([0, 1])).toThrow();
  });
});

describe('normalize', () => {
  it('maps theoretical min to -2 and max to +2 for every dim', () => {
    const mins = zeroScores(); const maxs = zeroScores();
    for (const d of DIMS) { mins[d] = dimRange(d).min; maxs[d] = dimRange(d).max; }
    for (const d of DIMS) {
      expect(normalize(mins)[d]).toBe(-2);
      expect(normalize(maxs)[d]).toBe(2);
    }
  });
  it('always returns integers in [-2,2]', () => {
    const n = normalize(accumulate(Array(12).fill(0)));
    for (const d of DIMS) {
      expect(Number.isInteger(n[d])).toBe(true);
      expect(Math.abs(n[d])).toBeLessThanOrEqual(2);
    }
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/core/scoring.ts`：

```ts
import { DIMS, type DimId, type Scores } from './types';
import { QUESTIONS } from './questions';

export function zeroScores(): Scores {
  return { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 };
}

export function accumulate(answers: number[]): Scores {
  if (answers.length !== QUESTIONS.length) throw new Error('need 12 answers');
  const s = zeroScores();
  answers.forEach((optIdx, qIdx) => {
    const opt = QUESTIONS[qIdx].options[optIdx];
    if (!opt) throw new Error(`invalid option ${optIdx} for q${qIdx + 1}`);
    for (const [d, v] of Object.entries(opt.scores)) s[d as DimId] += v!;
  });
  return s;
}

export function dimRange(dim: DimId): { min: number; max: number } {
  let min = 0, max = 0;
  for (const q of QUESTIONS) {
    const vals = q.options.map((o) => o.scores[dim] ?? 0);
    min += Math.min(...vals);
    max += Math.max(...vals);
  }
  return { min, max };
}

export function normalize(raw: Scores): Scores {
  const n = zeroScores();
  for (const d of DIMS) {
    const { min, max } = dimRange(d);
    if (max === min) { n[d] = 0; continue; }
    const v = Math.round(-2 + (4 * (raw[d] - min)) / (max - min));
    n[d] = Math.max(-2, Math.min(2, v));
  }
  return n;
}
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/core/scoring.ts app/src/core/scoring.test.ts
git commit -m "feat: raw accumulation and -2..2 normalization"
```

---

### Task 5: 距离匹配、平局与清晰度

**Files:**
- Create: `app/src/core/match.ts`
- Test: `app/src/core/match.test.ts`

**Interfaces:**
- Consumes: `RESULT_PROFILES`、`RESULT_IDS`、`Scores`
- Produces: `manhattan(a: Scores, b: Scores): number`、`avgDistanceToOthers(id: ResultId, profiles?): number`、`match(normalized: Scores, profiles?): {first: ResultId; second: ResultId; firstDistance: number; gap: number; clarity: Clarity}`

- [ ] **Step 1: 写失败测试**

创建 `app/src/core/match.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { manhattan, match, avgDistanceToOthers } from './match';
import { RESULT_PROFILES } from './results';

describe('manhattan', () => {
  it('landlord vs imoko distance is 4', () => {
    expect(manhattan(RESULT_PROFILES.landlord, RESULT_PROFILES.imoko)).toBe(4);
  });
});

describe('match', () => {
  it('exact landlord profile → landlord first, imoko second, high clarity', () => {
    const m = match(RESULT_PROFILES.landlord);
    expect(m.first).toBe('landlord');
    expect(m.firstDistance).toBe(0);
    expect(m.second).toBe('imoko');
    expect(m.gap).toBe(4);
    expect(m.clarity).toBe('high');
  });

  it('tie broken by uniqueness (larger avg distance to others wins)', () => {
    const profiles = {
      a: { D: 2, F: 0, E: 0, C: 0, B: 0, O: 0 },
      b: { D: -2, F: 0, E: 0, C: 0, B: 0, O: 0 },
      c: { D: -2, F: 1, E: 0, C: 0, B: 0, O: 0 },
    } as any;
    // {D:0,...} 与 a、b 等距(2)；b 与 c 接近，a 更独特 → 选 a
    const m = match({ D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 }, profiles);
    expect(m.first).toBe('a');
  });
});

describe('avgDistanceToOthers', () => {
  it('landlord is more unique than kansai', () => {
    expect(avgDistanceToOthers('landlord')).toBeGreaterThan(avgDistanceToOthers('kansai'));
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/core/match.ts`：

```ts
import { DIMS, RESULT_IDS, type Clarity, type ResultId, type Scores } from './types';
import { RESULT_PROFILES } from './results';

export function manhattan(a: Scores, b: Scores): number {
  return DIMS.reduce((sum, d) => sum + Math.abs(a[d] - b[d]), 0);
}

export function avgDistanceToOthers(
  id: string,
  profiles: Record<string, Scores> = RESULT_PROFILES,
): number {
  const others = Object.keys(profiles).filter((k) => k !== id);
  return others.reduce((s, k) => s + manhattan(profiles[id], profiles[k]), 0) / others.length;
}

const EPS = 1e-9;

export function match(
  normalized: Scores,
  profiles: Record<string, Scores> = RESULT_PROFILES,
) {
  const order = Object.keys(profiles); // 固定顺序 = 对象声明顺序（RESULT_IDS 顺序）
  const dists = order.map((id) => ({ id, d: manhattan(normalized, profiles[id]) }));
  const minD = Math.min(...dists.map((x) => x.d));
  const tied = dists.filter((x) => Math.abs(x.d - minD) < EPS);
  // 平局：先比独特度（平均距离更大者胜），再按固定顺序
  tied.sort((a, b) => {
    const u = avgDistanceToOthers(b.id, profiles) - avgDistanceToOthers(a.id, profiles);
    if (Math.abs(u) > EPS) return u < 0 ? -1 : 1;
    return order.indexOf(a.id) - order.indexOf(b.id);
  });
  const first = tied[0].id;
  const rest = dists.filter((x) => x.id !== first).sort((a, b) => a.d - b.d);
  const second = rest[0].id;
  const gap = rest[0].d - minD;
  const clarity: Clarity =
    minD < 6 && gap >= 1.5 ? 'high' : gap > 1 ? 'medium' : 'low';
  return { first: first as ResultId, second: second as ResultId, firstDistance: minD, gap, clarity };
}
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/core/match.ts app/src/core/match.test.ts
git commit -m "feat: manhattan matching with uniqueness tiebreak and clarity"
```

---

### Task 6: 三个隐藏结局判定

**Files:**
- Create: `app/src/core/hidden.ts`
- Test: `app/src/core/hidden.test.ts`

**Interfaces:**
- Consumes: `QUESTIONS`
- Produces: `isNoSmokingDay(date: Date): boolean`、`countResponsible(answers: number[]): number`、`maxSamePositionStreak(answers: number[]): number`、`detectHidden(answers: number[], submittedAt: Date): HiddenId | null`

- [ ] **Step 1: 写失败测试**

创建 `app/src/core/hidden.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { detectHidden, isNoSmokingDay, countResponsible, maxSamePositionStreak } from './hidden';

const MAY31 = new Date('2026-05-31T12:00:00+08:00');
const NORMAL = new Date('2026-08-04T12:00:00+08:00');

describe('isNoSmokingDay (Asia/Shanghai)', () => {
  it('true on May 31 Shanghai time', () => expect(isNoSmokingDay(MAY31)).toBe(true));
  it('false the day before', () =>
    expect(isNoSmokingDay(new Date('2026-05-30T23:59:00+08:00'))).toBe(false));
  it('false when UTC is May 31 but Shanghai is June 1', () =>
    expect(isNoSmokingDay(new Date('2026-05-31T20:00:00Z'))).toBe(false));
});

describe('detectHidden priority', () => {
  it('all-A gives only 7 responsible → no rentPaid, but streak 12 → repeater', () => {
    const allA = Array(12).fill(0);
    expect(countResponsible(allA)).toBe(7);
    expect(maxSamePositionStreak(allA)).toBe(12);
    expect(detectHidden(allA, NORMAL)).toBe('repeater');
  });
  it('8 responsible beats repeater', () => {
    const ans = Array(12).fill(0); ans[10] = 1; // q11 选 B（responsible）→ 8 个
    expect(countResponsible(ans)).toBe(8);
    expect(detectHidden(ans, NORMAL)).toBe('rentPaid');
  });
  it('noSmokingDay beats everything', () => {
    const ans = Array(12).fill(0); ans[10] = 1;
    expect(detectHidden(ans, MAY31)).toBe('noSmokingDay');
  });
  it('returns null for a mixed path', () => {
    expect(detectHidden([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], NORMAL)).toBeNull();
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/core/hidden.ts`：

```ts
import type { HiddenId } from './types';
import { QUESTIONS } from './questions';

export function isNoSmokingDay(date: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return get('month') === '05' && get('day') === '31';
}

export function countResponsible(answers: number[]): number {
  return answers.filter((opt, q) => QUESTIONS[q].options[opt]?.responsible).length;
}

export function maxSamePositionStreak(answers: number[]): number {
  let best = 0, cur = 0, prev = -1;
  for (const a of answers) {
    cur = a === prev ? cur + 1 : 1;
    prev = a;
    best = Math.max(best, cur);
  }
  return best;
}

export function detectHidden(answers: number[], submittedAt: Date): HiddenId | null {
  if (isNoSmokingDay(submittedAt)) return 'noSmokingDay';
  if (countResponsible(answers) >= 8) return 'rentPaid';
  if (maxSamePositionStreak(answers) >= 8) return 'repeater';
  return null;
}
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/core/hidden.ts app/src/core/hidden.test.ts
git commit -m "feat: deterministic hidden endings with fixed priority"
```

---

### Task 7: scoreQuiz() 纯函数总入口

**Files:**
- Create: `app/src/core/score.ts`
- Test: `app/src/core/score.test.ts`

**Interfaces:**
- Consumes: `accumulate`、`normalize`、`match`、`detectHidden`
- Produces: `scoreQuiz(answers: number[], submittedAt: Date, version?: string): Outcome`

- [ ] **Step 1: 写失败测试**

创建 `app/src/core/score.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { scoreQuiz } from './score';

const NORMAL = new Date('2026-08-04T12:00:00+08:00');

describe('scoreQuiz', () => {
  it('is deterministic: same input → identical outcome', () => {
    const ans = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];
    expect(scoreQuiz(ans, NORMAL)).toEqual(scoreQuiz(ans, NORMAL));
  });
  it('hidden ending overrides resultId but keeps first/second for reference', () => {
    const o = scoreQuiz(Array(12).fill(0), NORMAL); // repeater 路径
    expect(o.hidden).toBe('repeater');
    expect(o.resultId).toBe('repeater');
    expect(o.first).toBeTruthy(); // 常规匹配仍然计算并保留
  });
  it('normal path exposes clarity and version', () => {
    const o = scoreQuiz([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], NORMAL);
    expect(o.hidden).toBeNull();
    expect(o.resultId).toBe(o.first);
    expect(['high', 'medium', 'low']).toContain(o.clarity);
    expect(o.version).toBe('1.0.0');
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/core/score.ts`：

```ts
import type { Outcome } from './types';
import { accumulate, normalize } from './scoring';
import { match } from './match';
import { detectHidden } from './hidden';

export const QUIZ_VERSION = '1.0.0';

export function scoreQuiz(
  answers: number[],
  submittedAt: Date,
  version: string = QUIZ_VERSION,
): Outcome {
  const raw = accumulate(answers);
  const normalized = normalize(raw);
  const m = match(normalized);
  const hidden = detectHidden(answers, submittedAt);
  return {
    resultId: hidden ?? m.first,
    hidden,
    first: m.first,
    second: m.second,
    firstDistance: m.firstDistance,
    gap: m.gap,
    clarity: m.clarity,
    raw,
    normalized,
    version,
  };
}
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/core/score.ts app/src/core/score.test.ts
git commit -m "feat: pure scoreQuiz pipeline"
```

---

### Task 8: i18n 引擎 + zh-CN 全量文案

**Files:**
- Create: `app/src/i18n/index.ts`、`app/src/i18n/messages/zh-CN.json`、`app/src/utils/format.ts`
- Test: `app/src/i18n/i18n.test.ts`

**Interfaces:**
- Produces: `LOCALES`、`Locale`、`t(locale: Locale, key: string): string`、`detectLocale(langs: readonly string[]): Locale`、`MESSAGES: Record<Locale, Record<string,string>>`（Task 9 补齐其余三语言）、`fmt(template: string, vars: Record<string,string>): string`

**消息 ID 方案（后续任务全部依赖，不得改名）：**
`app.title` `app.tagline` `app.start` `app.continue` `app.restart` `app.disclaimer.age` `app.disclaimer.health` `app.disclaimer.fan`；`quiz.progress`（含 `{n}`/`{total}`）`quiz.prev` `quiz.next` `quiz.finish`；`q.q1.text` `q.q1.a`…`q.q12.d`；`result.<id>.title` / `.body` / `.short`（id 为 8 常规 + 3 隐藏）；`result.why` `result.almost`（含 `{second}`）`result.lowClarity` `result.dims`；`share.template`（含 `{title}`）`share.hashtags` `share.invite` `share.download` `share.copy` `share.copied`；`compare.title` `compare.score`（含 `{p}`）`compare.low` `compare.mid` `compare.high` `compare.you` `compare.them`；`theme.toggle` `theme.unlocked`

- [ ] **Step 1: 写失败测试**

创建 `app/src/i18n/i18n.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { t, detectLocale, MESSAGES, LOCALES } from './index';
import { QUESTIONS } from '../core/questions';
import { RESULT_IDS } from '../core/types';

describe('t', () => {
  it('returns zh-CN copy', () => {
    expect(t('zh-CN', 'app.title')).toBe('今天也在摆烂');
  });
  it('missing key throws (no runtime raw-ID display)', () => {
    expect(() => t('zh-CN', 'no.such.key')).toThrow();
  });
});

describe('zh-CN completeness', () => {
  it('covers every question and option', () => {
    for (const q of QUESTIONS) {
      expect(t('zh-CN', `q.${q.id}.text`)).toBeTruthy();
      for (const o of ['a', 'b', 'c', 'd']) expect(t('zh-CN', `q.${q.id}.${o}`)).toBeTruthy();
    }
  });
  it('covers title/body/short for all 11 endings', () => {
    for (const id of [...RESULT_IDS, 'noSmokingDay', 'rentPaid', 'repeater'])
      for (const part of ['title', 'body', 'short'])
        expect(t('zh-CN', `result.${id}.${part}`)).toBeTruthy();
  });
  it('all titles use the 今天也在 hook', () => {
    for (const id of RESULT_IDS)
      expect(t('zh-CN', `result.${id}.title`).startsWith('今天也在')).toBe(true);
  });
});

describe('detectLocale', () => {
  it('picks best match with zh-CN fallback', () => {
    expect(detectLocale(['ja'])).toBe('ja-JP');
    expect(detectLocale(['en-US'])).toBe('en');
    expect(detectLocale(['zh-TW'])).toBe('zh-TW');
    expect(detectLocale(['fr'])).toBe('zh-CN');
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现引擎与格式化工具**

创建 `app/src/utils/format.ts`：

```ts
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
```

创建 `app/src/i18n/index.ts`：

```ts
import zhCN from './messages/zh-CN.json';

export const LOCALES = ['zh-CN', 'zh-TW', 'ja-JP', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

// Task 9 会把其余三语言填入
export const MESSAGES: Record<Locale, Record<string, string>> = {
  'zh-CN': zhCN as Record<string, string>,
  'zh-TW': zhCN as Record<string, string>,
  'ja-JP': zhCN as Record<string, string>,
  en: zhCN as Record<string, string>,
};

export function t(locale: Locale, key: string): string {
  const v = MESSAGES[locale]?.[key] ?? MESSAGES['zh-CN'][key];
  if (v === undefined) throw new Error(`missing i18n key: ${key}`);
  return v;
}

export function detectLocale(langs: readonly string[]): Locale {
  for (const l of langs) {
    const low = l.toLowerCase();
    if (low.startsWith('zh-tw') || low.startsWith('zh-hant')) return 'zh-TW';
    if (low.startsWith('zh')) return 'zh-CN';
    if (low.startsWith('ja')) return 'ja-JP';
    if (low.startsWith('en')) return 'en';
  }
  return 'zh-CN';
}
```

- [ ] **Step 3: 写 zh-CN 全量文案**

创建 `app/src/i18n/messages/zh-CN.json`（完整内容，扁平键）：

```json
{
  "app.title": "今天也在摆烂",
  "app.tagline": "废宅公寓生存测试：12 题测出你是哪种活法",
  "app.start": "开始测试",
  "app.continue": "继续上次",
  "app.restart": "再测一次",
  "app.disclaimer.age": "本测试含烟酒与粗俗笑料的虚构世界观引用，建议 18 岁以上游玩。",
  "app.disclaimer.health": "吸烟与过量饮酒有害健康。本测试不询问你的真实烟酒使用情况。",
  "app.disclaimer.fan": "这是非官方同人娱乐测试，不是心理、人格或医学诊断。",
  "quiz.progress": "第 {n} / {total} 题",
  "quiz.prev": "上一题",
  "quiz.next": "下一题",
  "quiz.finish": "看我会住进哪一间",

  "q.q1.text": "房租到了，钱包只够先做一件事？",
  "q.q1.a": "先交房租，今晚不用听敲门",
  "q.q1.b": "买想要的，明天再说",
  "q.q1.c": "群里装死，等别人先提",
  "q.q1.d": "找房东谈，用劳动换缓期",
  "q.q2.text": "家人说“现在拍一张房间给我看”？",
  "q.q2.a": "只整理镜头里那一平米",
  "q.q2.b": "发以前的干净照片",
  "q.q2.c": "坦白失控，请远程监督十分钟",
  "q.q2.d": "全屋清扫，不整完不拍",
  "q.q3.text": "公寓群冷得像所有人都欠房租？",
  "q.q3.a": "讲一个不一定有人笑的梗",
  "q.q3.b": "丢怪视频，解释交给视频",
  "q.q3.c": "继续潜水，安静是高质量发言",
  "q.q3.d": "私聊最反常的人，确认没事",
  "q.q4.text": "打工到一半，状态彻底掉线了？",
  "q.q4.a": "拆成清单，机械做完能做的",
  "q.q4.b": "找角落缓五分钟再决定",
  "q.q4.c": "找熟人救场，承诺下次补",
  "q.q4.d": "说明状态，和负责人谈优先级",
  "q.q5.text": "邻居说你家味道和噪音飘过去了？",
  "q.q5.a": "道歉通风清理，问哪里受影响",
  "q.q5.b": "确认事实，该改就改",
  "q.q5.c": "不争辩，之后悄悄换方式",
  "q.q5.d": "带赔礼上门，聊成邻里会议",
  "q.q6.text": "游戏连败，直播间还有人挑衅？",
  "q.q6.a": "再开一局，排队不能停",
  "q.q6.b": "当场回嘴，但要回得好笑",
  "q.q6.c": "及时下播，明天复盘",
  "q.q6.d": "让观众投票决定离谱限制",
  "q.q7.text": "后辈带来不靠谱的发财计划？",
  "q.q7.a": "查来源成本最坏情况再谈",
  "q.q7.b": "陪写清风险，不替做决定",
  "q.q7.c": "会留好故事，试个小版本",
  "q.q7.d": "明确拒绝，指出最危险的坑",
  "q.q8.text": "冰箱只剩过期食物，还没吃晚饭？",
  "q.q8.a": "全部处理掉，买最简单的一餐",
  "q.q8.b": "敲邻居门，用下次请客换今晚",
  "q.q8.c": "喝水睡觉，明天问题交明天",
  "q.q8.d": "先拍“末日冰箱”发群再处理",
  "q.q9.text": "今天截稿，灵感像房租一样失踪？",
  "q.q9.a": "列结构和最小交付，烂稿胜空白",
  "q.q9.b": "突然大扫除，逃避得有建设性",
  "q.q9.c": "发给同伴，请帮我拆问题",
  "q.q9.d": "公开宣布今晚必交，用围观逼自己",
  "q.q10.text": "朋友把小事弄成整栋楼的事故？",
  "q.q10.a": "边骂边收拾，先停损失再算账",
  "q.q10.b": "问清事实和责任，不替人糊弄",
  "q.q10.c": "坐旁边陪着，等对方开口",
  "q.q10.d": "至少把它变成能笑的故事",
  "q.q11.text": "整天没人催，也没必须做的事？",
  "q.q11.a": "睡到自然醒再说",
  "q.q11.b": "修掉三个一直碍眼的小问题",
  "q.q11.c": "随便坐班车，陌生地方走走",
  "q.q11.d": "叫大家来看烂得值得讨论的电影",
  "q.q12.text": "结果马上出现，最真实的想法？",
  "q.q12.a": "赶紧打开，我已经开始猜了",
  "q.q12.b": "先发朋友，一起看才有意思",
  "q.q12.c": "想知道为什么判我，第二候选是谁",
  "q.q12.d": "先存着，做完手上的事…大概",

  "result.yani.title": "今天也在烟灰缸旁哲学",
  "result.yani.body": "你把生活过成临时文件，只有上头的东西永不清理。狼狈是真的，顽强也是真的。偶尔记得开窗，让空气和运气都流通一下。",
  "result.yani.short": "生活是临时文件，但我还活着。",
  "result.yaku.title": "今天也在低调跟随",
  "result.yaku.body": "你看起来配合，心里锁着不能随便打开的仓库。跟随不是没主见，而是在等值得相信的人。等到了，记得把门开一条缝。",
  "result.yaku.short": "我很乖，只是仓库没对你开放。",
  "result.hame.title": "今天也在不下播",
  "result.hame.body": "世界对你是直播间，尴尬连败事故都能剪成高光。热闹是天赋，但记得下播后也给自己留一点不用表演的安静。",
  "result.hame.short": "社死没关系，都是素材。",
  "result.kansai.title": "今天也在冷场救场",
  "result.kansai.body": "笑声还没来，第二个包袱已经出发。你用热闹救场，用嘴硬保护没说出口的认真。偶尔也允许自己不好笑一次。",
  "result.kansai.short": "冷场不可怕，我先笑就行。",
  "result.aru.title": "今天也在杯子堆里",
  "result.aru.body": "你很会把今天调成稍后处理，但现实不会替你收拾残局。先喝水、吃饭、睡觉，明天才有资格继续嘴硬。",
  "result.aru.short": "今天的事，交给明天的我。",
  "result.imoko.title": "今天也在骂着帮忙",
  "result.imoko.body": "你嘴上骂得最狠，手上收拾得最勤。替所有人兜底，也替自己划界限。但别忘了，可靠的人也可以求助。",
  "result.imoko.short": "骂是骂，垃圾还是我来分。",
  "result.tatsuro.title": "今天也在截稿烟雾",
  "result.tatsuro.body": "灵感不燃，截止时间倒是很会燃。你总能在混乱里交出一点东西，也该为自己保留不靠危机驱动的创作时间。",
  "result.tatsuro.short": "灵感不燃，截稿夜最燃。",
  "result.landlord.title": "今天也在收房租",
  "result.landlord.body": "你是这栋楼最后的常识，修东西也修人。温柔可以延期，房租不行。但别把所有人的生活都扛成自己的责任。",
  "result.landlord.short": "温柔可以延期，房租不行。",
  "result.noSmokingDay.title": "今天也在世界无烟日通风",
  "result.noSmokingDay.body": "今天是世界无烟日，全楼同时开窗。新鲜空气涌进来的瞬间，大家都有点不习惯。吸烟有害健康——你已经知道了对吧。",
  "result.noSmokingDay.short": "全楼通风，今天呼吸免费。",
  "result.rentPaid.title": "今天也在准时交租",
  "result.rentPaid.body": "你做到了这栋楼最不可能的事——房租按时交，房间能见人，垃圾不过夜。恭喜，你不属于这里（褒义）。",
  "result.rentPaid.short": "我做到了这栋楼最不可能的事。",
  "result.repeater.title": "今天也在复读",
  "result.repeater.body": "你连续选了同一个位置，像极了楼里那只复读的鹩哥。生活也许很机械，但至少你非常、非常稳定。",
  "result.repeater.short": "我很稳定，稳定得像复读机。",

  "result.why": "为什么是这个结果",
  "result.almost": "差一点就是「{second}」",
  "result.lowClarity": "你跨在几种住民之间，第二候选也很像你。",
  "result.dims": "六维画像",

  "share.template": "测了废宅公寓，我是「{title}」。",
  "share.hashtags": "#今天也在摆烂 #废宅公寓测试",
  "share.invite": "拉朋友一起摆烂",
  "share.download": "下载结果图",
  "share.copy": "复制文案",
  "share.copied": "已复制",

  "compare.title": "公寓兼容度",
  "compare.score": "你们的公寓兼容度：{p}%",
  "compare.low": "你会被赶出去。",
  "compare.mid": "勉强能当邻居。",
  "compare.high": "可以合租，试试吧。",
  "compare.you": "你",
  "compare.them": "Ta",

  "theme.toggle": "切换主题",
  "theme.unlocked": "拖延狂魔解锁：公寓告示板主题"
}
```

- [ ] **Step 4: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/i18n app/src/utils/format.ts
git commit -m "feat: i18n engine with full zh-CN copy"
```

---

### Task 9: zh-TW / ja-JP / en 三语言文案与一致性测试

**Files:**
- Create: `app/src/i18n/messages/zh-TW.json`、`app/src/i18n/messages/ja-JP.json`、`app/src/i18n/messages/en.json`
- Modify: `app/src/i18n/index.ts`（导入真实文件替换占位）
- Test: `app/src/i18n/completeness.test.ts`

**Interfaces:**
- Consumes: Task 8 的消息 ID 方案（键名必须完全一致）
- Produces: 四语言完整 `MESSAGES`

- [ ] **Step 1: 写失败测试**

创建 `app/src/i18n/completeness.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { MESSAGES, LOCALES } from './index';
import { scoreQuiz } from '../core/score';

describe('locale completeness', () => {
  it('all locales share the exact same key set', () => {
    const base = Object.keys(MESSAGES['zh-CN']).sort();
    for (const l of LOCALES) {
      expect(Object.keys(MESSAGES[l]).sort()).toEqual(base);
    }
  });
  it('no locale has an empty string', () => {
    for (const l of LOCALES)
      for (const [k, v] of Object.entries(MESSAGES[l]))
        expect(v.length, `${l}:${k}`).toBeGreaterThan(0);
  });
});

describe('cross-locale result consistency', () => {
  it('scoring takes no locale input, so results are locale-independent by construction', () => {
    const o = scoreQuiz([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], new Date('2026-08-04T12:00:00+08:00'));
    // 结果对象里不允许出现任何 locale 字段或文案
    expect(JSON.stringify(o)).not.toMatch(/今天|Still|今日/);
  });
});
```

Run: `npm test` Expected: FAIL（三个 JSON 还是 zh-CN 占位、键集相同但需真实文件）

- [ ] **Step 2: 写 zh-TW 文案**

创建 `app/src/i18n/messages/zh-TW.json`：与 zh-CN 同键集。转换要点（其余按繁体逐句转换，此处列出必须本地化而非机械转换的键）：

```json
{
  "app.title": "今天也在擺爛",
  "app.tagline": "廢宅公寓生存測驗：12 題測出你是哪種活法",
  "quiz.finish": "看我會住進哪一間",
  "result.yani.title": "今天也在菸灰缸旁哲學",
  "result.aru.title": "今天也在杯子堆裡",
  "result.imoko.title": "今天也在罵著幫忙",
  "result.landlord.title": "今天也在收房租",
  "share.hashtags": "#今天也在擺爛 #廢宅公寓測驗",
  "compare.low": "你會被趕出去。",
  "compare.mid": "勉強能當鄰居。",
  "compare.high": "可以合租，試試吧。"
}
```

其余键：把 zh-CN 全部值转为台湾正体用字（烟→菸、脏→髒、视频→影片、点赞→按讚等），保持句意与长度接近。执行者用 zh-CN 文件为底稿逐键转换，**不得增删键**。

- [ ] **Step 3: 写 ja-JP 文案**

创建 `app/src/i18n/messages/ja-JP.json`（完整键集；题目与结果为等效改写，非直译。核心键示例，其余同风格补全）：

```json
{
  "app.title": "今日もダメ人間",
  "app.tagline": "ダメ人間アパート診断：12問であなたの生き方がバレる",
  "app.start": "診断スタート",
  "app.continue": "続きから",
  "app.restart": "もう一回",
  "app.disclaimer.age": "タバコ・酒・下品なネタを含むフィクションです。18歳以上推奨。",
  "app.disclaimer.health": "喫煙と過度の飲酒は健康に害を及ぼします。実際の使用状況は質問しません。",
  "app.disclaimer.fan": "非公式のファンメイド診断です。心理・医学的診断ではありません。",
  "quiz.progress": "{n} / {total} 問目",
  "quiz.prev": "戻る",
  "quiz.next": "次へ",
  "quiz.finish": "どの部屋に住むか見る",
  "q.q1.text": "家賃日。財布は一つのことにしか使えない？",
  "q.q1.a": "先に家賃。今夜はノックに怯えない",
  "q.q1.b": "欲しい物を買う。明日の自分に任せる",
  "q.q1.c": "グループで既読スルー、誰かが言い出すまで待つ",
  "q.q1.d": "大家に交渉。労働と期日で延期をもらう",
  "result.yani.title": "今日も灰皿のそばで哲学",
  "result.yani.body": "生活は一時ファイル。ハマった物だけは絶対消さない。ボロボロなのも本当、しぶとく生きてるのも本当。たまには窓を開けよう。",
  "result.yani.short": "生活は一時ファイル。でも生きてる。",
  "result.yaku.title": "今日もひっそり後輩",
  "result.hame.title": "今日も配信やめられない",
  "result.kansai.title": "今日もスベっても喋る",
  "result.aru.title": "今日も缶に埋もれてる",
  "result.imoko.title": "今日も文句言いつつ世話焼き",
  "result.tatsuro.title": "今日も締切と煙の中",
  "result.landlord.title": "今日も家賃回収",
  "result.noSmokingDay.title": "今日も世界禁煙デーで換気",
  "result.rentPaid.title": "今日も家賃をちゃんと払う",
  "result.repeater.title": "今日もリピート中",
  "result.almost": "あと少しで「{second}」だった",
  "share.template": "アパート診断やったら「{title}」でした。",
  "share.hashtags": "#今日もダメ人間 #ダメ人間アパート診断",
  "compare.score": "アパート相性：{p}%",
  "compare.low": "追い出されます。",
  "compare.mid": "ギリギリ隣人ならOK。",
  "compare.high": "ルームシェアいけます。",
  "theme.unlocked": "先延ばし魔が解錠：掲示板テーマ"
}
```

q2–q12 与各 result 的 body/short 按同风格补全（口语、短句、不用中文网络梗直译）。**不得增删键**。

- [ ] **Step 4: 写 en 文案**

创建 `app/src/i18n/messages/en.json`（完整键集；核心键示例，其余同风格补全）：

```json
{
  "app.title": "Still Trashy Today",
  "app.tagline": "Beastfolk Apartment Survival Quiz: 12 questions to expose how you live",
  "app.start": "Start",
  "app.continue": "Continue",
  "app.restart": "Retake",
  "app.disclaimer.age": "Fictional world with smoking, drinking and crude jokes. 18+ recommended.",
  "app.disclaimer.health": "Smoking and excessive drinking harm your health. We never ask about your real habits.",
  "app.disclaimer.fan": "Unofficial fan-made quiz for fun. Not a psychological or medical assessment.",
  "quiz.progress": "Question {n} of {total}",
  "quiz.prev": "Back",
  "quiz.next": "Next",
  "quiz.finish": "Show me my room",
  "q.q1.text": "Rent day. Your wallet covers exactly one thing?",
  "q.q1.a": "Pay rent first. No door-knocking tonight",
  "q.q1.b": "Buy the thing. Tomorrow-me will figure it out",
  "q.q1.c": "Play dead in the group chat",
  "q.q1.d": "Negotiate with the landlord: labor for time",
  "result.yani.title": "Still Philosophizing by the Ashtray",
  "result.yani.body": "Your life is a temp file — only your obsessions never get cleaned up. The mess is real, and so is the stubborn will to live. Open a window sometimes.",
  "result.yani.short": "Life is a temp file, but I'm still here.",
  "result.yaku.title": "Still Quietly Tagging Along",
  "result.hame.title": "Still Not Ending the Stream",
  "result.kansai.title": "Still Saving the Dead Chat",
  "result.aru.title": "Still Buried in Empty Cans",
  "result.imoko.title": "Still Scolding While Helping",
  "result.tatsuro.title": "Still Racing the Deadline",
  "result.landlord.title": "Still Collecting the Rent",
  "result.noSmokingDay.title": "Still Airing Out on World No Tobacco Day",
  "result.rentPaid.title": "Still Paying Rent on Time",
  "result.repeater.title": "Still on Repeat",
  "result.almost": "One step away from \"{second}\"",
  "share.template": "Took the apartment quiz — I'm \"{title}\".",
  "share.hashtags": "#StillTrashyToday #ApartmentQuiz",
  "compare.score": "Apartment compatibility: {p}%",
  "compare.low": "You'd get evicted.",
  "compare.mid": "Barely neighbor material.",
  "compare.high": "Roommate material. Go for it.",
  "theme.unlocked": "Procrastinator unlock: Notice Board theme"
}
```

q2–q12 与其余 result body/short 按同风格补全。**不得增删键**。

- [ ] **Step 5: 更新 index.ts 导入真实文件**

```ts
import zhCN from './messages/zh-CN.json';
import zhTW from './messages/zh-TW.json';
import jaJP from './messages/ja-JP.json';
import en from './messages/en.json';

export const MESSAGES: Record<Locale, Record<string, string>> = {
  'zh-CN': zhCN, 'zh-TW': zhTW, 'ja-JP': jaJP, en,
} as Record<Locale, Record<string, string>>;
```

- [ ] **Step 6: 运行测试** Run: `npm test` Expected: PASS（键集一致性测试是这一任务的验收门）

- [ ] **Step 7: Commit**

```bash
git add app/src/i18n
git commit -m "feat: zh-TW ja-JP en locales with completeness tests"
```

---

### Task 10: localStorage 持久化（带版本号）

**Files:**
- Create: `app/src/utils/storage.ts`
- Test: `app/src/utils/storage.test.ts`

**Interfaces:**
- Produces: `saveDraft(d: Draft)`、`loadDraft(): Draft | null`、`clearDraft()`、`saveResult(r: StoredResult)`、`loadResult(): StoredResult | null`；`Draft = {schemaVersion: 1; answers: (number|null)[]; index: number; updatedAt: string}`；`StoredResult = {schemaVersion: 1; answers: number[]; outcome: Outcome; submittedAt: string}`

- [ ] **Step 1: 写失败测试**

创建 `app/src/utils/storage.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { saveDraft, loadDraft, clearDraft, saveResult, loadResult } from './storage';

beforeEach(() => localStorage.clear());

describe('draft', () => {
  it('round-trips', () => {
    const d = { schemaVersion: 1 as const, answers: [0, null, 2], index: 2, updatedAt: '2026-08-04T00:00:00Z' };
    saveDraft(d);
    expect(loadDraft()).toEqual(d);
    clearDraft();
    expect(loadDraft()).toBeNull();
  });
  it('corrupt JSON → null, not crash', () => {
    localStorage.setItem('yanineko.draft.v1', '{oops');
    expect(loadDraft()).toBeNull();
  });
  it('wrong schemaVersion → null', () => {
    localStorage.setItem('yanineko.draft.v1', JSON.stringify({ schemaVersion: 99 }));
    expect(loadDraft()).toBeNull();
  });
});

describe('result', () => {
  it('round-trips', () => {
    const r = { schemaVersion: 1 as const, answers: [0], outcome: { resultId: 'yani' } as any, submittedAt: 'x' };
    saveResult(r);
    expect(loadResult()?.outcome.resultId).toBe('yani');
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/utils/storage.ts`：

```ts
import type { Outcome } from '../core/types';

export interface Draft {
  schemaVersion: 1;
  answers: (number | null)[];
  index: number;
  updatedAt: string;
}
export interface StoredResult {
  schemaVersion: 1;
  answers: number[];
  outcome: Outcome;
  submittedAt: string;
}

const DRAFT_KEY = 'yanineko.draft.v1';
const RESULT_KEY = 'yanineko.result.v1';

function loadJson<T extends { schemaVersion: number }>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const v = JSON.parse(raw) as T;
    return v?.schemaVersion === 1 ? v : null;
  } catch {
    return null;
  }
}

export const saveDraft = (d: Draft) => localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
export const loadDraft = () => loadJson<Draft>(DRAFT_KEY);
export const clearDraft = () => localStorage.removeItem(DRAFT_KEY);
export const saveResult = (r: StoredResult) => localStorage.setItem(RESULT_KEY, JSON.stringify(r));
export const loadResult = () => loadJson<StoredResult>(RESULT_KEY);
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/utils/storage.ts app/src/utils/storage.test.ts
git commit -m "feat: versioned localStorage draft and result persistence"
```

---

### Task 11: 答题状态 store

**Files:**
- Create: `app/src/store/quizStore.ts`
- Test: `app/src/store/quizStore.test.ts`

**Interfaces:**
- Consumes: `scoreQuiz`、storage 函数
- Produces: zustand store `useQuizStore`：state `{answers: (number|null)[]; index: number; outcome: Outcome | null}`；actions `answer(optIdx: number)`、`goto(i: number)`、`next()`、`prev()`、`submit(now?: Date)`、`reset()`、`hydrate()`

- [ ] **Step 1: 写失败测试**

创建 `app/src/store/quizStore.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useQuizStore } from './quizStore';
import { loadDraft } from '../utils/storage';

beforeEach(() => {
  localStorage.clear();
  useQuizStore.getState().reset();
});

describe('quizStore', () => {
  it('answer records choice, autosaves draft, does NOT auto-advance', () => {
    useQuizStore.getState().answer(2);
    const s = useQuizStore.getState();
    expect(s.answers[0]).toBe(2);
    expect(s.index).toBe(0); // 不自动跳题
    expect(loadDraft()?.answers[0]).toBe(2);
  });
  it('submit requires all answers', () => {
    expect(() => useQuizStore.getState().submit()).toThrow();
  });
  it('full run produces outcome and clears draft', () => {
    const st = useQuizStore.getState();
    for (let i = 0; i < 12; i++) { st.goto(i); useQuizStore.getState().answer((i % 3) + 1); }
    useQuizStore.getState().submit(new Date('2026-08-04T12:00:00+08:00'));
    expect(useQuizStore.getState().outcome).not.toBeNull();
    expect(loadDraft()).toBeNull();
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/store/quizStore.ts`：

```ts
import { create } from 'zustand';
import { scoreQuiz } from '../core/score';
import type { Outcome } from '../core/types';
import { saveDraft, loadDraft, clearDraft, saveResult, loadResult } from '../utils/storage';

interface QuizState {
  answers: (number | null)[];
  index: number;
  outcome: Outcome | null;
  answer: (optIdx: number) => void;
  goto: (i: number) => void;
  next: () => void;
  prev: () => void;
  submit: (now?: Date) => void;
  reset: () => void;
  hydrate: () => void;
}

const empty = () => Array<number | null>(12).fill(null);

export const useQuizStore = create<QuizState>((set, get) => ({
  answers: empty(),
  index: 0,
  outcome: null,
  answer: (optIdx) => {
    const answers = [...get().answers];
    answers[get().index] = optIdx;
    set({ answers });
    saveDraft({ schemaVersion: 1, answers, index: get().index, updatedAt: new Date().toISOString() });
  },
  goto: (i) => set({ index: Math.max(0, Math.min(11, i)) }),
  next: () => get().goto(get().index + 1),
  prev: () => get().goto(get().index - 1),
  submit: (now = new Date()) => {
    const answers = get().answers;
    if (answers.some((a) => a === null)) throw new Error('unanswered questions');
    const outcome = scoreQuiz(answers as number[], now);
    set({ outcome });
    saveResult({ schemaVersion: 1, answers: answers as number[], outcome, submittedAt: now.toISOString() });
    clearDraft();
  },
  reset: () => { clearDraft(); set({ answers: empty(), index: 0, outcome: null }); },
  hydrate: () => {
    const r = loadResult();
    if (r) { set({ outcome: r.outcome, answers: r.answers }); return; }
    const d = loadDraft();
    if (d) set({ answers: [...d.answers, ...empty()].slice(0, 12), index: d.index });
  },
}));
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/store/quizStore.ts app/src/store/quizStore.test.ts
git commit -m "feat: quiz store with autosave draft and pure submit"
```

---

### Task 12: 双主题系统（CSS 变量 + 彩蛋解锁）

**Files:**
- Create: `app/src/theme/themes.css`、`app/src/store/themeStore.ts`
- Test: `app/src/store/themeStore.test.ts`

**Interfaces:**
- Produces: `useThemeStore`：state `{theme: 'sticky' | 'notice'; noticeUnlocked: boolean}`；actions `setTheme(t)`、`unlockNotice()`、`hydrate()`。文档根设置 `data-theme` 属性由 UI 层完成（Task 13）

- [ ] **Step 1: 写失败测试**

创建 `app/src/store/themeStore.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useThemeStore } from './themeStore';

beforeEach(() => { localStorage.clear(); useThemeStore.setState({ theme: 'sticky', noticeUnlocked: false }); });

describe('themeStore', () => {
  it('defaults to sticky, notice locked', () => {
    expect(useThemeStore.getState().theme).toBe('sticky');
    expect(useThemeStore.getState().noticeUnlocked).toBe(false);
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
    expect(useThemeStore.getState().theme).toBe('notice');
    expect(useThemeStore.getState().noticeUnlocked).toBe(true);
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现 store**

创建 `app/src/store/themeStore.ts`：

```ts
import { create } from 'zustand';

export type ThemeId = 'sticky' | 'notice';
const KEY = 'yanineko.theme.v1';

interface ThemeState {
  theme: ThemeId;
  noticeUnlocked: boolean;
  setTheme: (t: ThemeId) => void;
  unlockNotice: () => void;
  hydrate: () => void;
}

const persist = (s: { theme: ThemeId; noticeUnlocked: boolean }) =>
  localStorage.setItem(KEY, JSON.stringify(s));

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'sticky',
  noticeUnlocked: false,
  setTheme: (t) => {
    if (t === 'notice' && !get().noticeUnlocked) return;
    set({ theme: t });
    persist({ theme: t, noticeUnlocked: get().noticeUnlocked });
  },
  unlockNotice: () => {
    set({ noticeUnlocked: true });
    persist({ theme: get().theme, noticeUnlocked: true });
  },
  hydrate: () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const v = JSON.parse(raw);
      if (v.theme === 'sticky' || v.theme === 'notice')
        set({ theme: v.theme, noticeUnlocked: !!v.noticeUnlocked });
    } catch { /* 损坏时保持默认 */ }
  },
}));
```

- [ ] **Step 3: 写两套 CSS 变量**

创建 `app/src/theme/themes.css`：

```css
:root, [data-theme='sticky'] {
  --bg: #FFF4B3;          /* 便签黄 */
  --bg-alt: #F3EEDC;
  --ink: #171A16;         /* 圆珠笔黑 */
  --accent: #E7DD53;      /* 烟草黄：行动/进度/盖章 */
  --selected: #B9D7C7;    /* 薄荷灰绿：选中态 */
  --warn: #9B4B36;        /* 锈红 */
  --card-radius: 4px;
  --stamp-content: '✓';
}
[data-theme='notice'] {
  --bg: #F3EEDC;          /* 旧纸 */
  --bg-alt: #E8E0C8;
  --ink: #171A16;
  --accent: #9B4B36;      /* 催缴章锈红为主行动色 */
  --selected: #E7DD53;
  --warn: #9B4B36;
  --card-radius: 0px;
  --stamp-content: '印';
}

/* 全局交互约束 */
button, label.option { min-width: 44px; min-height: 44px; }
:focus-visible { outline: 3px solid var(--warn); outline-offset: 2px; }

/* 选中态：颜色 + 粗边 + 盖章，不只靠颜色 */
label.option { display: block; border: 2px solid var(--ink); background: var(--bg-alt);
  padding: 12px; margin: 8px 0; cursor: pointer; border-radius: var(--card-radius); }
label.option:has(input:checked) { background: var(--selected); border-width: 4px; }
label.option:has(input:checked)::after { content: var(--stamp-content);
  color: var(--warn); font-weight: bold; float: right; }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: opacity 0.15s !important; }
}
```

- [ ] **Step 4: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/theme app/src/store/themeStore.ts app/src/store/themeStore.test.ts
git commit -m "feat: dual theme system with easter-egg unlock"
```

---

### Task 13: 路由、首页与答题页

**Files:**
- Create: `app/src/App.tsx`、`app/src/pages/HomePage.tsx`、`app/src/pages/QuizPage.tsx`
- Modify: `app/src/main.tsx`（挂路由与 themes.css）
- Test: `app/src/pages/QuizPage.test.tsx`

**Interfaces:**
- Consumes: `useQuizStore`、`useThemeStore`、`t`、`detectLocale`、`fmt`
- Produces: 路由 `/:locale/`（首页）、`/:locale/quiz`、`/:locale/result`；`useLocale(): Locale` hook（从路由参数读取并校验）

- [ ] **Step 1: 写失败测试**

创建 `app/src/pages/QuizPage.test.tsx`：

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QuizPage } from './QuizPage';
import { useQuizStore } from '../store/quizStore';

function renderQuiz() {
  return render(
    <MemoryRouter initialEntries={['/zh-CN/quiz']}>
      <Routes><Route path="/:locale/quiz" element={<QuizPage />} /></Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => { localStorage.clear(); useQuizStore.getState().reset(); });

describe('QuizPage', () => {
  it('renders q1 with 4 radio options in a fieldset', () => {
    renderQuiz();
    expect(screen.getByRole('group')).toBeTruthy(); // fieldset
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.getByText('房租到了，钱包只够先做一件事？')).toBeTruthy();
  });
  it('selecting stores answer without auto-advancing', async () => {
    renderQuiz();
    await userEvent.click(screen.getAllByRole('radio')[1]);
    expect(useQuizStore.getState().answers[0]).toBe(1);
    expect(screen.getByText('房租到了，钱包只够先做一件事？')).toBeTruthy();
  });
  it('last question shows finish label', async () => {
    renderQuiz();
    useQuizStore.getState().goto(11);
    renderQuiz();
    expect(screen.getAllByText('看我会住进哪一间').length).toBeGreaterThan(0);
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现 useLocale 与 App 路由**

创建 `app/src/App.tsx`：

```tsx
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { LOCALES, type Locale, detectLocale } from './i18n';
import { HomePage } from './pages/HomePage';
import { QuizPage } from './pages/QuizPage';
import { ResultPage } from './pages/ResultPage';
import { useEffect } from 'react';
import { useThemeStore } from './store/themeStore';

export function useLocale(): Locale {
  const { locale } = useParams();
  return (LOCALES as readonly string[]).includes(locale ?? '') ? (locale as Locale) : 'zh-CN';
}

function ThemeRoot({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { useThemeStore.getState().hydrate(); }, []);
  return <>{children}</>;
}

export function App() {
  const detected = detectLocale(navigator.languages ?? [navigator.language]);
  return (
    <BrowserRouter>
      <ThemeRoot>
        <Routes>
          <Route path="/" element={<Navigate to={`/${detected}/`} replace />} />
          <Route path="/:locale/" element={<HomePage />} />
          <Route path="/:locale/quiz" element={<QuizPage />} />
          <Route path="/:locale/result" element={<ResultPage />} />
        </Routes>
      </ThemeRoot>
    </BrowserRouter>
  );
}
```

修改 `app/src/main.tsx`：引入 `./theme/themes.css` 与 `<App />`，并在 locale 变化时设置 `document.documentElement.lang`。

- [ ] **Step 3: 实现首页**

创建 `app/src/pages/HomePage.tsx`：

```tsx
import { Link } from 'react-router-dom';
import { t, LOCALES } from '../i18n';
import { useLocale } from '../App';
import { loadDraft } from '../utils/storage';

export function HomePage() {
  const locale = useLocale();
  const hasDraft = loadDraft() !== null;
  return (
    <main>
      <h1>{t(locale, 'app.title')}</h1>
      <p>{t(locale, 'app.tagline')}</p>
      <nav aria-label="language">
        {LOCALES.map((l) => (
          <Link key={l} to={`/${l}/`} lang={l}>{l}</Link>
        ))}
      </nav>
      <Link to={`/${locale}/quiz`} role="button">{t(locale, 'app.start')}</Link>
      {hasDraft && <Link to={`/${locale}/quiz`} role="button">{t(locale, 'app.continue')}</Link>}
      <footer>
        <p>{t(locale, 'app.disclaimer.age')}</p>
        <p>{t(locale, 'app.disclaimer.health')}</p>
        <p>{t(locale, 'app.disclaimer.fan')}</p>
      </footer>
    </main>
  );
}
```

- [ ] **Step 4: 实现答题页**

创建 `app/src/pages/QuizPage.tsx`：

```tsx
import { useNavigate } from 'react-router-dom';
import { t } from '../i18n';
import { fmt } from '../utils/format';
import { useLocale } from '../App';
import { useQuizStore } from '../store/quizStore';
import { useThemeStore } from '../store/themeStore';
import { QUESTIONS } from '../core/questions';
import { useEffect } from 'react';

const OPT = ['a', 'b', 'c', 'd'] as const;

export function QuizPage() {
  const locale = useLocale();
  const nav = useNavigate();
  const { answers, index, answer, next, prev, submit } = useQuizStore();
  useEffect(() => { useQuizStore.getState().hydrate(); }, []);

  const q = QUESTIONS[index];
  const isLast = index === QUESTIONS.length - 1;
  const allAnswered = answers.every((a) => a !== null);

  const onFinish = () => {
    // Q12 选 D（index 3）→ 解锁告示板主题彩蛋
    if (answers[11] === 3) useThemeStore.getState().unlockNotice();
    submit();
    nav(`/${locale}/result`);
  };

  return (
    <main>
      <p aria-live="polite">{fmt(t(locale, 'quiz.progress'), { n: index + 1, total: 12 })}</p>
      <progress value={answers.filter((a) => a !== null).length} max={12} />
      <fieldset>
        <legend>{t(locale, `q.${q.id}.text`)}</legend>
        {OPT.map((o, i) => (
          <label className="option" key={o}>
            <input type="radio" name={q.id} checked={answers[index] === i}
              onChange={() => answer(i)} />
            {t(locale, `q.${q.id}.${o}`)}
          </label>
        ))}
      </fieldset>
      <button onClick={prev} disabled={index === 0}>{t(locale, 'quiz.prev')}</button>
      {isLast
        ? <button onClick={onFinish} disabled={!allAnswered}>{t(locale, 'quiz.finish')}</button>
        : <button onClick={next} disabled={answers[index] === null}>{t(locale, 'quiz.next')}</button>}
    </main>
  );
}
```

- [ ] **Step 5: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 6: 手动冒烟**

Run: `npm run dev` — 四个 locale 首页可达、12 题可答完并跳转 result 路由（result 页下一任务实现，暂 404 可接受）。

- [ ] **Step 7: Commit**

```bash
git add app/src
git commit -m "feat: locale routing, home and quiz pages with a11y radios"
```

---

### Task 14: 分享文案（P0：短版模板 + 标签 + 第二候选彩蛋 + 邀请链接）

**Files:**
- Create: `app/src/share/text.ts`
- Test: `app/src/share/text.test.ts`

**Interfaces:**
- Consumes: `t`、`fmt`、`Outcome`
- Produces: `buildShareText(locale: Locale, outcome: Outcome, url: string): string`、`buildInviteUrl(origin: string, locale: Locale, outcome: Outcome): string`（形如 `${origin}/${locale}/?inv=${resultId}`）

- [ ] **Step 1: 写失败测试**

创建 `app/src/share/text.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { buildShareText, buildInviteUrl } from './text';
import { scoreQuiz } from '../core/score';

const outcome = scoreQuiz([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], new Date('2026-08-04T12:00:00+08:00'));

describe('buildShareText', () => {
  it('zh-CN contains template + short + almost + tags + url', () => {
    const s = buildShareText('zh-CN', outcome, 'https://x.test/zh-CN/');
    expect(s).toContain('测了废宅公寓，我是「');
    expect(s).toContain('差一点就是「');
    expect(s).toContain('#今天也在摆烂');
    expect(s).toContain('https://x.test/zh-CN/');
  });
  it('hidden ending omits the almost line', () => {
    const hidden = scoreQuiz(Array(12).fill(0), new Date('2026-08-04T12:00:00+08:00')); // repeater
    const s = buildShareText('zh-CN', hidden, 'u');
    expect(s).not.toContain('差一点');
  });
});

describe('buildInviteUrl', () => {
  it('encodes locale and result id', () => {
    expect(buildInviteUrl('https://x.test', 'ja-JP', outcome))
      .toBe(`https://x.test/ja-JP/?inv=${outcome.resultId}`);
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/share/text.ts`：

```ts
import { t, type Locale } from '../i18n';
import { fmt } from '../utils/format';
import type { Outcome } from '../core/types';

export function buildShareText(locale: Locale, outcome: Outcome, url: string): string {
  const title = t(locale, `result.${outcome.resultId}.title`);
  const short = t(locale, `result.${outcome.resultId}.short`);
  const parts = [fmt(t(locale, 'share.template'), { title }), short];
  if (!outcome.hidden) {
    const second = t(locale, `result.${outcome.second}.title`);
    parts.push(fmt(t(locale, 'result.almost'), { second }));
  }
  parts.push(url, t(locale, 'share.hashtags'));
  return parts.join(' ');
}

export function buildInviteUrl(origin: string, locale: Locale, outcome: Outcome): string {
  return `${origin}/${locale}/?inv=${outcome.resultId}`;
}
```

- [ ] **Step 3: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/src/share/text.ts app/src/share/text.test.ts
git commit -m "feat: P0 share text with second-candidate hook and invite url"
```

---

### Task 15: 公寓兼容度 + 结果页（含对比区、主题切换、分享操作）

**Files:**
- Create: `app/src/core/compare.ts`、`app/src/pages/ResultPage.tsx`
- Test: `app/src/core/compare.test.ts`、`app/src/pages/ResultPage.test.tsx`

**Interfaces:**
- Consumes: `manhattan`、`RESULT_PROFILES`、`useQuizStore`、`useThemeStore`、`buildShareText`、`buildInviteUrl`
- Produces: `compatibility(a: ResultId, b: ResultId): number`（1..99 整数）、`compatBucket(p: number): 'low'|'mid'|'high'`

- [ ] **Step 1: 写 compare 失败测试**

创建 `app/src/core/compare.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { compatibility, compatBucket } from './compare';

describe('compatibility', () => {
  it('yani vs landlord = 25 (distance 18 of 24)', () => {
    expect(compatibility('yani', 'landlord')).toBe(25);
  });
  it('yani vs aru = 92 (distance 2)', () => {
    expect(compatibility('yani', 'aru')).toBe(92);
  });
  it('is symmetric', () => {
    expect(compatibility('hame', 'imoko')).toBe(compatibility('imoko', 'hame'));
  });
});

describe('compatBucket', () => {
  it('buckets', () => {
    expect(compatBucket(25)).toBe('low');
    expect(compatBucket(30)).toBe('mid');
    expect(compatBucket(70)).toBe('high');
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现 compare**

创建 `app/src/core/compare.ts`：

```ts
import type { ResultId } from './types';
import { RESULT_PROFILES } from './results';
import { manhattan } from './match';

const MAX_DIST = 24; // 6 维 × 最大差 4

export function compatibility(a: ResultId, b: ResultId): number {
  const d = manhattan(RESULT_PROFILES[a], RESULT_PROFILES[b]);
  return Math.max(1, Math.min(99, Math.round(100 - (d / MAX_DIST) * 100)));
}

export function compatBucket(p: number): 'low' | 'mid' | 'high' {
  return p < 30 ? 'low' : p < 70 ? 'mid' : 'high';
}
```

Run: `npm test` Expected: compare 测试 PASS

- [ ] **Step 3: 写结果页失败测试**

创建 `app/src/pages/ResultPage.test.tsx`：

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ResultPage } from './ResultPage';
import { useQuizStore } from '../store/quizStore';

function renderResult(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/zh-CN/result${search}`]}>
      <Routes><Route path="/:locale/result" element={<ResultPage />} /></Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useQuizStore.getState().reset();
  useQuizStore.setState({ answers: [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1] });
  useQuizStore.getState().submit(new Date('2026-08-04T12:00:00+08:00'));
});

describe('ResultPage', () => {
  it('shows 今天也在 title, why-section and disclaimers', () => {
    renderResult();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('今天也在');
    expect(screen.getByText('为什么是这个结果')).toBeTruthy();
    expect(screen.getByText(/非官方同人/)).toBeTruthy();
  });
  it('shows compare section when ?inv= is a valid result id', () => {
    renderResult('?inv=landlord');
    expect(screen.getByText(/公寓兼容度/)).toBeTruthy();
  });
  it('ignores invalid inv param', () => {
    renderResult('?inv=hacker');
    expect(screen.queryByText(/公寓兼容度/)).toBeNull();
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 4: 实现结果页**

创建 `app/src/pages/ResultPage.tsx`：

```tsx
import { Link, useSearchParams } from 'react-router-dom';
import { t } from '../i18n';
import { fmt } from '../utils/format';
import { useLocale } from '../App';
import { useQuizStore } from '../store/quizStore';
import { useThemeStore } from '../store/themeStore';
import { RESULT_IDS, DIMS, type ResultId } from '../core/types';
import { compatibility, compatBucket } from '../core/compare';
import { buildShareText, buildInviteUrl } from '../share/text';
import { useEffect, useState } from 'react';

export function ResultPage() {
  const locale = useLocale();
  const [params] = useSearchParams();
  const { outcome } = useQuizStore();
  const { theme, noticeUnlocked, setTheme } = useThemeStore();
  const [copied, setCopied] = useState(false);
  useEffect(() => { useQuizStore.getState().hydrate(); }, []);
  if (!outcome) return <Link to={`/${locale}/quiz`}>{t(locale, 'app.start')}</Link>;

  const inv = params.get('inv');
  const inviter = (RESULT_IDS as readonly string[]).includes(inv ?? '') ? (inv as ResultId) : null;
  const myRegular = outcome.hidden ? outcome.first : (outcome.resultId as ResultId);
  const shareUrl = `${location.origin}/${locale}/`;
  const shareText = buildShareText(locale, outcome, shareUrl);

  const onShare = async () => {
    try {
      if (navigator.share) { await navigator.share({ text: shareText }); return; }
      throw new Error('no web share');
    } catch {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    }
  };

  return (
    <main>
      {noticeUnlocked && (
        <button onClick={() => setTheme(theme === 'sticky' ? 'notice' : 'sticky')}
          aria-label={t(locale, 'theme.toggle')}>{t(locale, 'theme.toggle')}</button>
      )}
      <h1>{t(locale, `result.${outcome.resultId}.title`)}</h1>
      <p>{t(locale, `result.${outcome.resultId}.body`)}</p>

      <section>
        <h2>{t(locale, 'result.why')}</h2>
        {!outcome.hidden && (
          <p>{fmt(t(locale, 'result.almost'), { second: t(locale, `result.${outcome.second}.title`) })}</p>
        )}
        {outcome.clarity === 'low' && <p>{t(locale, 'result.lowClarity')}</p>}
        <details>
          <summary>{t(locale, 'result.dims')}</summary>
          <ul>{DIMS.map((d) => <li key={d}>{d}: {outcome.normalized[d]}</li>)}</ul>
        </details>
      </section>

      {inviter && (
        <section>
          <h2>{t(locale, 'compare.title')}</h2>
          <p>{t(locale, 'compare.you')}: {t(locale, `result.${myRegular}.title`)}</p>
          <p>{t(locale, 'compare.them')}: {t(locale, `result.${inviter}.title`)}</p>
          <p>{fmt(t(locale, 'compare.score'), { p: compatibility(myRegular, inviter) })}{' '}
            {t(locale, `compare.${compatBucket(compatibility(myRegular, inviter))}`)}</p>
        </section>
      )}

      <button onClick={onShare}>{copied ? t(locale, 'share.copied') : t(locale, 'share.copy')}</button>
      <button onClick={async () => {
        await navigator.clipboard.writeText(buildInviteUrl(location.origin, locale, outcome));
        setCopied(true);
      }}>{t(locale, 'share.invite')}</button>
      <Link to={`/${locale}/quiz`} onClick={() => useQuizStore.getState().reset()}>
        {t(locale, 'app.restart')}
      </Link>

      <footer>
        <p>{t(locale, 'app.disclaimer.health')}</p>
        <p>{t(locale, 'app.disclaimer.fan')}</p>
      </footer>
    </main>
  );
}
```

- [ ] **Step 5: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add app/src/core/compare.ts app/src/core/compare.test.ts app/src/pages/ResultPage.tsx app/src/pages/ResultPage.test.tsx
git commit -m "feat: result page with compare, theme toggle and share actions"
```

---

### Task 16: 平衡报告（固定种子模拟）

**Files:**
- Create: `app/src/core/balance.ts`
- Test: `app/src/core/balance.test.ts`

**Interfaces:**
- Consumes: `scoreQuiz`
- Produces: `mulberry32(seed: number): () => number`、`simulate(n: number, seed: number): Record<string, number>`（各结果 ID → 占比 0..1；用固定非无烟日日期提交）

- [ ] **Step 1: 写失败测试**

创建 `app/src/core/balance.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { simulate, mulberry32 } from './balance';
import { RESULT_IDS } from './types';

describe('mulberry32', () => {
  it('is deterministic', () => {
    const a = mulberry32(42), b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('simulate 20k (release gate uses 500k via same fn)', () => {
  const dist = simulate(20000, 42);
  it('all 8 regular results reachable', () => {
    for (const id of RESULT_IDS) expect(dist[id] ?? 0).toBeGreaterThan(0);
  });
  it('no regular result exceeds 25%', () => {
    for (const id of RESULT_IDS) expect(dist[id]).toBeLessThanOrEqual(0.25);
  });
  it('every regular result reaches at least 2%', () => {
    for (const id of RESULT_IDS) expect(dist[id]).toBeGreaterThanOrEqual(0.02);
  });
});
```

Run: `npm test` Expected: FAIL

**注意**：若占比断言失败，这不是代码 bug，而是平衡问题——按策划书规定回到题目分数或画像做版本化调整，重跑报告。执行者不得为让测试通过而放宽阈值。

- [ ] **Step 2: 实现**

创建 `app/src/core/balance.ts`：

```ts
import { scoreQuiz } from './score';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NORMAL_DATE = new Date('2026-08-04T12:00:00+08:00');

export function simulate(n: number, seed: number): Record<string, number> {
  const rand = mulberry32(seed);
  const counts: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const answers = Array.from({ length: 12 }, () => Math.floor(rand() * 4));
    const id = scoreQuiz(answers, NORMAL_DATE).resultId;
    counts[id] = (counts[id] ?? 0) + 1;
  }
  const dist: Record<string, number> = {};
  for (const [k, v] of Object.entries(counts)) dist[k] = v / n;
  return dist;
}
```

- [ ] **Step 3: 运行测试**

Run: `npm test` Expected: PASS（若占比不达标，见 Step 1 注意事项，调整 `questions.ts` 分数或 `results.ts` 画像后重跑，并把调整记录写进 commit message）

- [ ] **Step 4: 创建发布检查说明**

创建 `app/scripts/balance.md`：

```markdown
# 发布前平衡检查

日常 CI：`npm test` 内含 20k 固定种子模拟。
发布前：临时把 balance.test.ts 中 simulate(20000, 42) 改为 simulate(500000, 42) 运行一次，
记录各结果占比到发布说明，然后改回。
修改 questions.ts / results.ts 后必须重跑本检查。
```

- [ ] **Step 5: Commit**

```bash
git add app/src/core/balance.ts app/src/core/balance.test.ts app/scripts/balance.md
git commit -m "feat: seeded distribution simulation as balance gate"
```

---

### Task 17: Canvas 分享卡（标准 1080×1440 / 故事 1080×1920 / 对比图）+ 下载回退

**Files:**
- Create: `app/src/share/card.ts`
- Modify: `app/src/pages/ResultPage.tsx`（接入下载按钮）
- Test: `app/src/share/card.test.ts`

**Interfaces:**
- Consumes: `t`、`Outcome`、`ThemeId`、`compatibility`
- Produces: `CARD_SIZES = {standard: {w:1080,h:1440}, story: {w:1080,h:1920}}`、`drawShareCard(ctx: Card2D, opts: CardOpts): void`、`downloadCard(canvas: HTMLCanvasElement, filename: string): void`；`Card2D` 是 `CanvasRenderingContext2D` 的最小接口子集（可注入 fake 测试）；`CardOpts = {size: 'standard'|'story'; locale: Locale; outcome: Outcome; theme: ThemeId; url: string; compareWith?: ResultId}`

- [ ] **Step 1: 写失败测试（注入 fake context，不依赖真实 canvas）**

创建 `app/src/share/card.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { drawShareCard, CARD_SIZES } from './card';
import { scoreQuiz } from '../core/score';

function fakeCtx() {
  const calls: { fn: string; args: unknown[] }[] = [];
  const rec = (fn: string) => (...args: unknown[]) => { calls.push({ fn, args }); };
  return {
    calls,
    fillStyle: '', font: '', textAlign: 'left',
    fillRect: rec('fillRect'), fillText: rec('fillText'),
    strokeRect: rec('strokeRect'), strokeStyle: '', lineWidth: 1,
    measureText: () => ({ width: 100 }),
  } as any;
}

const outcome = scoreQuiz([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], new Date('2026-08-04T12:00:00+08:00'));

describe('drawShareCard', () => {
  it('standard card paints background covering 1080x1440 and draws title text', () => {
    const ctx = fakeCtx();
    drawShareCard(ctx, { size: 'standard', locale: 'zh-CN', outcome, theme: 'sticky', url: 'https://x.test' });
    const bg = ctx.calls.find((c: any) => c.fn === 'fillRect');
    expect(bg.args).toEqual([0, 0, 1080, 1440]);
    const texts = ctx.calls.filter((c: any) => c.fn === 'fillText').map((c: any) => c.args[0]);
    expect(texts.some((s: string) => s.includes('今天也在'))).toBe(true);
    expect(texts.some((s: string) => s.includes('非官方'))).toBe(true); // 免责声明必须在图上
  });
  it('story size uses 1080x1920', () => {
    const ctx = fakeCtx();
    drawShareCard(ctx, { size: 'story', locale: 'zh-CN', outcome, theme: 'notice', url: 'u' });
    expect(ctx.calls[0].args).toEqual([0, 0, 1080, 1920]);
  });
  it('compare card includes compatibility percentage', () => {
    const ctx = fakeCtx();
    drawShareCard(ctx, { size: 'standard', locale: 'zh-CN', outcome, theme: 'sticky', url: 'u', compareWith: 'landlord' });
    const texts = ctx.calls.filter((c: any) => c.fn === 'fillText').map((c: any) => c.args[0]);
    expect(texts.some((s: string) => /\d+%/.test(s))).toBe(true);
  });
});

describe('CARD_SIZES', () => {
  it('matches spec', () => {
    expect(CARD_SIZES.standard).toEqual({ w: 1080, h: 1440 });
    expect(CARD_SIZES.story).toEqual({ w: 1080, h: 1920 });
  });
});
```

Run: `npm test` Expected: FAIL

- [ ] **Step 2: 实现**

创建 `app/src/share/card.ts`：

```ts
import { t, type Locale } from '../i18n';
import { fmt } from '../utils/format';
import type { Outcome, ResultId } from '../core/types';
import { DIMS, RESULT_IDS } from '../core/types';
import type { ThemeId } from '../store/themeStore';
import { compatibility } from '../core/compare';

export const CARD_SIZES = {
  standard: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
} as const;

const THEME_COLORS: Record<ThemeId, { bg: string; ink: string; accent: string; warn: string }> = {
  sticky: { bg: '#FFF4B3', ink: '#171A16', accent: '#E7DD53', warn: '#9B4B36' },
  notice: { bg: '#F3EEDC', ink: '#171A16', accent: '#9B4B36', warn: '#9B4B36' },
};

export interface Card2D {
  fillStyle: string; strokeStyle: string; font: string; textAlign: string; lineWidth: number;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
}

export interface CardOpts {
  size: keyof typeof CARD_SIZES;
  locale: Locale;
  outcome: Outcome;
  theme: ThemeId;
  url: string;
  compareWith?: ResultId;
}

export function drawShareCard(ctx: Card2D, opts: CardOpts): void {
  const { w, h } = CARD_SIZES[opts.size];
  const c = THEME_COLORS[opts.theme];
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = c.ink; ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = c.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(t(opts.locale, `result.${opts.outcome.resultId}.title`), w / 2, 220);
  ctx.font = '44px sans-serif';
  ctx.fillText(t(opts.locale, `result.${opts.outcome.resultId}.short`), w / 2, 330);

  // 六维条
  ctx.font = '36px sans-serif';
  DIMS.forEach((d, i) => {
    const y = 460 + i * 90;
    ctx.fillStyle = c.ink;
    ctx.fillText(`${d}`, 120, y);
    ctx.fillStyle = c.accent;
    const v = opts.outcome.normalized[d]; // -2..2
    ctx.fillRect(w / 2, y - 30, v * 100, 40); // 中轴向两侧
    ctx.strokeRect(w / 2 - 200, y - 30, 400, 40);
  });

  if (opts.compareWith) {
    const me = opts.outcome.hidden ? opts.outcome.first : (opts.outcome.resultId as ResultId);
    const p = compatibility(me, opts.compareWith);
    ctx.fillStyle = c.warn;
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(fmt(t(opts.locale, 'compare.score'), { p }), w / 2, h - 400);
  }

  ctx.fillStyle = c.ink;
  ctx.font = '32px sans-serif';
  ctx.fillText(opts.url, w / 2, h - 200);
  ctx.font = '26px sans-serif';
  ctx.fillText(t(opts.locale, 'app.disclaimer.fan'), w / 2, h - 130);
  ctx.fillText(t(opts.locale, 'app.disclaimer.health'), w / 2, h - 90);
}

export function downloadCard(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
}
```

- [ ] **Step 3: 接入结果页下载按钮**

修改 `app/src/pages/ResultPage.tsx`，在分享按钮组中加入：

```tsx
import { drawShareCard, downloadCard, CARD_SIZES } from '../share/card';

// 组件内新增：
const onDownload = (size: 'standard' | 'story') => {
  const { w, h } = CARD_SIZES[size];
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawShareCard(ctx, { size, locale, outcome, theme, url: shareUrl, compareWith: inviter ?? undefined });
  downloadCard(canvas, `yanineko-${outcome.resultId}-${size}.png`);
};

// JSX 按钮组中：
<button onClick={() => onDownload('standard')}>{t(locale, 'share.download')} 3:4</button>
<button onClick={() => onDownload('story')}>{t(locale, 'share.download')} 9:16</button>
```

- [ ] **Step 4: 运行测试** Run: `npm test` Expected: PASS

- [ ] **Step 5: 手动验证**

Run: `npm run dev` — 完成一次测试，下载两种尺寸 PNG，切换主题后再下载确认配色变化；带 `?inv=landlord` 进入确认对比图含百分比。

- [ ] **Step 6: Commit**

```bash
git add app/src/share/card.ts app/src/share/card.test.ts app/src/pages/ResultPage.tsx
git commit -m "feat: canvas share cards (standard/story/compare) with download"
```

---

### Task 18: 收尾——构建验证、跨语言一致性端到端、README

**Files:**
- Create: `app/src/e2e.test.ts`、`app/README.md`

**Interfaces:**
- Consumes: 全部前序模块

- [ ] **Step 1: 写跨语言一致性 + 隐藏结局端到端测试**

创建 `app/src/e2e.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { scoreQuiz } from './core/score';
import { LOCALES, t } from './i18n';
import { buildShareText } from './share/text';
import { mulberry32 } from './core/balance';

const NORMAL = new Date('2026-08-04T12:00:00+08:00');

describe('cross-locale end-to-end', () => {
  it('100 random paths: outcome identical regardless of locale, and every locale renders it', () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 100; i++) {
      const answers = Array.from({ length: 12 }, () => Math.floor(rand() * 4));
      const o = scoreQuiz(answers, NORMAL);
      for (const l of LOCALES) {
        expect(t(l, `result.${o.resultId}.title`)).toBeTruthy();
        expect(buildShareText(l, o, 'https://x.test').length).toBeGreaterThan(10);
      }
    }
  });
  it('all 11 endings have renderable copy in all locales', () => {
    const ids = ['yani','yaku','hame','kansai','aru','imoko','tatsuro','landlord','noSmokingDay','rentPaid','repeater'];
    for (const l of LOCALES) for (const id of ids)
      expect(t(l, `result.${id}.title`)).toBeTruthy();
  });
});
```

Run: `npm test` Expected: PASS（若 FAIL 说明前序任务有键缺失，回去补）

- [ ] **Step 2: 生产构建验证**

```bash
cd /d/Project/Codex/Yanineko/app
npm run build
```

Expected: 构建成功。检查 `dist/` 内不含任何 `reference/` 文件：

```bash
grep -ri "yanineko-anime\|yanmaga" dist/ && echo "LEAK FOUND" || echo "clean"
```

Expected: `clean`

- [ ] **Step 3: 写 README**

创建 `app/README.md`：

```markdown
# 今天也在摆烂：废宅公寓生存测试

四语言（zh-CN/zh-TW/ja-JP/en）纯静态娱乐测试。12 题 6 维，8 常规 + 3 隐藏结局，双主题切换。

## 开发
- `npm install && npm run dev`
- `npm test` — 单测 + 20k 固定种子平衡门 + 跨语言一致性
- `npm run build` — 静态产物在 dist/，部署需 SPA fallback（所有路径重写到 index.html）

## 铁律
- 计分是纯函数（src/core/score.ts），不接受 locale 输入
- 文案只存 src/i18n/messages/*.json，键集四语言必须一致
- 修改 questions.ts / results.ts 后必须重跑 scripts/balance.md 的发布检查
- reference/ 目录第三方素材永不进入本目录与构建产物

## 待办（授权闸门）
公开发布前必须确认角色名与形象的二创/授权路线（见 planning/yanineko-test/INTEGRATED_PLAN.md 第 M0 节）。
```

- [ ] **Step 4: 最终提交**

```bash
cd /d/Project/Codex/Yanineko
git add app
git commit -m "test: cross-locale e2e, build verification and README"
```

---

## Self-Review 记录

- **Spec 覆盖**：策划书 v1.1 的双主题（Task 12/13/17）、P0 短版文案与标签（Task 8/9/14）、P1 故事卡/邀请/对比（Task 14/15/17）、12 题 6 维计分（Task 2–7）、四语言一致性（Task 8/9/18）、持久化恢复（Task 10/11）、平衡指标（Task 16）、可访问性约束（Task 12 CSS + Task 13 radio/fieldset）、免责声明（Task 8 文案 + Task 13/15/17 展示）均有对应任务。**已知缺口（有意留到后续）**：360/768/1280 截图检查与真人审校属 M4 人工验收，不在本自动化计划内；zh-TW/ja/en 的 q2–q12 与部分 body 由执行者按给定风格样例补全，完整性由 Task 9 的键集测试强制把关。
- **占位符扫描**：Task 9 三语言文件明确标注"按样例风格补全 + 键集测试验收"，其余任务代码均为可直接落盘的实文件。
- **类型一致性**：`Outcome`/`Scores`/`ResultId` 在 Task 2 定义后，Task 4–17 的签名已逐一核对一致；`useLocale` 定义在 Task 13 并被 Task 15 消费；`ThemeId` 定义在 Task 12 并被 Task 17 消费。

---

## 里程碑映射

| 计划任务 | 对应策划书里程碑 |
|---------|----------------|
| Task 1–7 | M1 内容与计分原型 |
| Task 8–9 | M1 + M4 文案（自动化部分） |
| Task 10–13 | M3 前端实现 |
| Task 14–17 | M3 + 一期传播功能（P0/P1） |
| Task 16、18 | M4 验收（自动化部分）+ M5 发布前检查 |
| 人工余项 | M0 授权闸门、M2 视觉正稿、M4 真人审校 |
