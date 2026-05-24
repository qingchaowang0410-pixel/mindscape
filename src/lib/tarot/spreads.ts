/**
 * 6 种牌阵定义
 * 与 draw.py 的 SPREADS 完全一致；详细布局见
 * .claude/skills/daman-ovo-0404-tarot-skill/references/spreads.md
 */

export type SpreadKey =
  | "single"
  | "three"
  | "diamond"
  | "moon"
  | "horseshoe"
  | "celtic";

export interface Position {
  /** 牌位名称（"过去"、"现在"、"未来" …） */
  name: string;
  /** 关键位：大阿卡纳概率提升至 ~60%（普通位 ~28%） */
  keyPosition: boolean;
  /** 倾向正位：正位概率从 60% 提升到 70%（用于"结果"位） */
  favorUpright?: boolean;
}

export interface SpreadDef {
  key: SpreadKey;
  /** 中文显示名 */
  name: string;
  /** 一句话适用场景 */
  description: string;
  /** 预计解读时长（分钟） */
  estimateMinutes: number;
  positions: Position[];
}

export const SPREADS: Record<SpreadKey, SpreadDef> = {
  single: {
    key: "single",
    name: "单张牌",
    description: "当下能量、每日指引、简单问答",
    estimateMinutes: 2,
    positions: [{ name: "当前指引", keyPosition: true }],
  },
  three: {
    key: "three",
    name: "三牌阵",
    description: "过去 · 现在 · 未来 / 情况 · 行动 · 结果",
    estimateMinutes: 5,
    positions: [
      { name: "过去", keyPosition: false },
      { name: "现在", keyPosition: true },
      { name: "未来", keyPosition: false, favorUpright: true },
    ],
  },
  diamond: {
    key: "diamond",
    name: "五牌阵（菱形）",
    description: "核心 · 根源 · 阻力 · 潜力 · 建议",
    estimateMinutes: 7,
    positions: [
      { name: "核心", keyPosition: true },
      { name: "根源", keyPosition: false },
      { name: "阻力", keyPosition: false },
      { name: "潜力", keyPosition: false },
      { name: "建议", keyPosition: true, favorUpright: true },
    ],
  },
  moon: {
    key: "moon",
    name: "月亮牌阵",
    description: "新月 · 上弦 · 满月 · 下弦（月度规划）",
    estimateMinutes: 6,
    positions: [
      { name: "新月", keyPosition: true },
      { name: "上弦", keyPosition: false },
      { name: "满月", keyPosition: true },
      { name: "下弦", keyPosition: false },
    ],
  },
  horseshoe: {
    key: "horseshoe",
    name: "马蹄形（7 张）",
    description: "远过去 → 当前 → 结果（弧线展开）",
    estimateMinutes: 8,
    positions: [
      { name: "远期过去", keyPosition: false },
      { name: "近期过去", keyPosition: false },
      { name: "当前", keyPosition: true },
      { name: "近期未来", keyPosition: false },
      { name: "外部影响", keyPosition: true },
      { name: "建议", keyPosition: false, favorUpright: true },
      { name: "结果", keyPosition: true, favorUpright: true },
    ],
  },
  celtic: {
    key: "celtic",
    name: "凯尔特十字（10 张）",
    description: "复杂局面、多维度深入分析",
    estimateMinutes: 12,
    positions: [
      { name: "核心", keyPosition: true },
      { name: "交叉", keyPosition: false },
      { name: "意识目标", keyPosition: false },
      { name: "根基过去", keyPosition: false },
      { name: "近期过去", keyPosition: true },
      { name: "近期未来", keyPosition: false },
      { name: "自我", keyPosition: false },
      { name: "环境", keyPosition: false },
      { name: "希望与恐惧", keyPosition: false },
      { name: "结果", keyPosition: true, favorUpright: true },
    ],
  },
};

/** 按 estimate 升序排好的 4 个 P0 牌阵（单张/三牌阵/五牌阵/凯尔特十字） */
export const P0_SPREADS: readonly SpreadKey[] = [
  "single",
  "three",
  "diamond",
  "celtic",
];
