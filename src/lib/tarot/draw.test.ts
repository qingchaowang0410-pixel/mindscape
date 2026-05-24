/**
 * 抽牌引擎冒烟测试 — 用 node:test 跑，不依赖 vitest/jest
 *
 * 运行：
 *   npx tsx --test src/lib/tarot/draw.test.ts
 *
 * 测试目标（5 项）：
 *   1. 同 seed 多次调用 → 完全一致（确定性）
 *   2. 不同 seed → 输出不同（随机性）
 *   3. 不重复抽取（凯尔特十字 10 张牌全部唯一）
 *   4. 正逆位比例符合预期（1000 次单张抽样，正位 50-70%）
 *   5. 大阿卡纳在关键位的占比明显高于普通位（500 次抽样）
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { drawCards } from "./draw";
import { SPREADS } from "./spreads";

const fixedNow = new Date("2026-05-24T20:00:00+08:00"); // 夜晚

test("同 seed 应当输出完全一致（确定性）", () => {
  const a = drawCards({ spread: "celtic", seed: 12345, now: fixedNow });
  const b = drawCards({ spread: "celtic", seed: 12345, now: fixedNow });
  assert.deepEqual(a.cards, b.cards);
  assert.equal(a.seed, b.seed);
});

test("不同 seed 应当输出不同（合理随机性）", () => {
  const a = drawCards({ spread: "three", seed: 100, now: fixedNow });
  const b = drawCards({ spread: "three", seed: 200, now: fixedNow });
  // 至少 1 张牌不同（理论上 78×78×78 中重合概率极低）
  const sameCount = a.cards.filter(
    (c, i) => c.card === b.cards[i].card,
  ).length;
  assert.ok(sameCount < 3, `期望至少 1 张牌不同，实际全部相同 (seed=100 vs 200)`);
});

test("凯尔特十字 10 张牌应当全部唯一（不重复抽取）", () => {
  const result = drawCards({ spread: "celtic", now: fixedNow });
  const names = result.cards.map((c) => c.card);
  const unique = new Set(names);
  assert.equal(unique.size, 10, `期望 10 张唯一，实际 ${unique.size} 张`);
});

test("正位比例应当在 50%-70% 之间（1000 次抽样）", () => {
  let upright = 0;
  for (let i = 0; i < 1000; i++) {
    const r = drawCards({ spread: "single", seed: i, now: fixedNow });
    if (r.cards[0].orientation === "正位") upright++;
  }
  const ratio = upright / 1000;
  assert.ok(
    ratio >= 0.5 && ratio <= 0.7,
    `期望正位比例 50%-70%，实际 ${(ratio * 100).toFixed(1)}%`,
  );
});

test("关键位的大阿卡纳概率应当显著高于普通位（500 次抽样对比）", () => {
  // 三牌阵：position[0]=过去(非关键)、position[1]=现在(关键)
  let majorAtKey = 0;
  let majorAtNormal = 0;
  for (let i = 0; i < 500; i++) {
    const r = drawCards({ spread: "three", seed: i, now: fixedNow });
    if (r.cards[1].isMajor) majorAtKey++;     // 现在=关键位
    if (r.cards[0].isMajor) majorAtNormal++;  // 过去=普通位
  }
  assert.ok(
    majorAtKey > majorAtNormal * 1.3,
    `关键位大阿卡纳应至少多 30%；实际：关键位 ${majorAtKey}，普通位 ${majorAtNormal}`,
  );
});

test("所有 6 种牌阵都应当能正常抽取（不抛错）", () => {
  for (const key of Object.keys(SPREADS) as (keyof typeof SPREADS)[]) {
    const r = drawCards({ spread: key, now: fixedNow });
    assert.equal(r.cards.length, SPREADS[key].positions.length);
  }
});

test("未知牌阵应当抛出明确错误", () => {
  assert.throws(
    // @ts-expect-error 故意传错的 key
    () => drawCards({ spread: "unknown_spread" }),
    /未知牌阵/,
  );
});

test("时段判断：夜晚应当返回 night 标签", () => {
  const r = drawCards({ spread: "single", now: fixedNow });
  assert.equal(r.timeFactor, "night");
  assert.match(r.timeFactorLabel, /夜晚/);
});
