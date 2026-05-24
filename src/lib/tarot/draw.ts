/**
 * 抽牌核心算法 — 移植自
 * .claude/skills/daman-ovo-0404-tarot-skill/scripts/draw.py
 *
 * 算法保真度：
 * - 78 张牌池、不重复抽取 ✅
 * - 关键位置大阿卡纳权重 60%（普通位 28%）✅
 * - 正位 60% / 逆位 40%（favorUpright 位上调至 70%）✅
 * - 时段因子（早火风 / 午水土 / 夜大阿卡纳 +8%）✅
 * - 加密强种子（Web Crypto）✅
 *
 * 与 Python 版差异（见 rng.ts 注释）：
 * - PRNG 算法：mulberry32（TS）vs Mersenne Twister（Python）
 * - 同 seed 下两版输出不等价，但各自版本内 seed 复现 100% 一致
 */

import {
  ALL_CARDS,
  cardElement,
  isMajorArcana,
  type Element,
} from "./cards";
import { SPREADS, type SpreadKey, type Position } from "./spreads";
import { createRng, generateSeed } from "./rng";

export type Orientation = "正位" | "逆位";

export type TimeFactor = "morning" | "afternoon" | "night";

export interface DrawnCard {
  /** 牌位名（"过去"、"现在" …） */
  position: string;
  /** 牌名（"权杖五"、"愚者" …） */
  card: string;
  /** 正位 / 逆位 */
  orientation: Orientation;
  /** 是否大阿卡纳 */
  isMajor: boolean;
}

export interface DrawResult {
  /** 用于复现的种子值 */
  seed: number;
  /** 牌阵 key */
  spread: SpreadKey;
  /** 牌阵中文名 */
  spreadName: string;
  /** 用户问题（可为空） */
  question: string;
  /** 抽牌时段 */
  timeFactor: TimeFactor;
  /** 时段中文描述 */
  timeFactorLabel: string;
  /** 抽到的牌（按牌位顺序） */
  cards: DrawnCard[];
  /** ISO 时间戳，便于持久化 */
  drawnAt: string;
}

export interface DrawOptions {
  spread: SpreadKey;
  question?: string;
  /** 可选：指定种子复现 */
  seed?: number;
  /** 可选：覆盖当前时间（仅测试用） */
  now?: Date;
}

const TIME_FACTOR_LABEL: Record<TimeFactor, string> = {
  morning: "早晨（火 / 风元素活跃期）",
  afternoon: "午后（水 / 土元素活跃期）",
  night: "夜晚（灵性 / 潜意识活跃期）",
};

function getTimeFactor(now: Date): {
  name: TimeFactor;
  boostedElements: Element[];
  boostMajor: boolean;
} {
  const hour = now.getHours();
  if (hour >= 6 && hour < 12) {
    return { name: "morning", boostedElements: ["火", "风"], boostMajor: false };
  }
  if (hour >= 12 && hour < 18) {
    return { name: "afternoon", boostedElements: ["水", "土"], boostMajor: false };
  }
  return { name: "night", boostedElements: [], boostMajor: true };
}

/**
 * 计算单张牌在指定牌位下的抽取权重。
 * 复现 draw.py 的权重逻辑：
 *   关键位 + 大阿卡纳 → ×(60/28) ≈ 2.14
 *   普通位 + 大阿卡纳 → ×1.0
 *   时段元素匹配 → ×1.08
 *   夜晚 + 大阿卡纳 → ×1.08
 */
function cardWeight(
  card: string,
  pos: Position,
  boostedElements: Element[],
  boostMajor: boolean,
): number {
  const major = isMajorArcana(card);
  let w = 1.0;

  // 位置权重
  if (pos.keyPosition && major) {
    w *= 60 / 28; // ≈ 2.142857
  }
  // (普通位 + 大阿卡纳 = ×1.0，no-op)
  // (任何位 + 小阿卡纳 = ×1.0，no-op)

  // 时段因子 +8%
  if (boostMajor && major) {
    w *= 1.08;
  } else if (!boostMajor) {
    const elem = cardElement(card);
    if (elem !== null && boostedElements.includes(elem)) {
      w *= 1.08;
    }
  }

  return w;
}

/**
 * 主入口：根据牌阵、问题、可选种子，返回完整抽牌结果。
 *
 * @throws Error 当 spread key 未知时
 */
export function drawCards(options: DrawOptions): DrawResult {
  const { spread: spreadKey, question = "", now = new Date() } = options;

  const spread = SPREADS[spreadKey];
  if (!spread) {
    throw new Error(`未知牌阵：${spreadKey}`);
  }

  const seed = options.seed ?? generateSeed();
  const rng = createRng(seed);
  const tf = getTimeFactor(now);

  const pool = [...ALL_CARDS];
  const drawn: DrawnCard[] = [];

  for (const pos of spread.positions) {
    const weights = pool.map((card) =>
      cardWeight(card, pos, tf.boostedElements, tf.boostMajor),
    );
    const idx = rng.weightedChoice(weights);
    const card = pool[idx];
    pool.splice(idx, 1); // 不重复

    const uprightProb = pos.favorUpright ? 0.7 : 0.6;
    const orientation: Orientation =
      rng.random() < uprightProb ? "正位" : "逆位";

    drawn.push({
      position: pos.name,
      card,
      orientation,
      isMajor: isMajorArcana(card),
    });
  }

  return {
    seed,
    spread: spreadKey,
    spreadName: spread.name,
    question,
    timeFactor: tf.name,
    timeFactorLabel: TIME_FACTOR_LABEL[tf.name],
    cards: drawn,
    drawnAt: now.toISOString(),
  };
}
