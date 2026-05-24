/**
 * 78 张塔罗牌数据
 * 与 .claude/skills/daman-ovo-0404-tarot-skill/scripts/draw.py 保持一致
 *
 * - 22 张大阿卡纳（Major Arcana）
 * - 56 张小阿卡纳（Minor Arcana）：4 花色 × 14 点数（Ace-10 + 侍从/骑士/皇后/国王）
 *
 * 牌义详细文本见 .claude/skills/daman-ovo-0404-tarot-skill/references/cards.md
 */

export const MAJOR_ARCANA = [
  "愚者",
  "魔术师",
  "女祭司",
  "女皇",
  "皇帝",
  "教皇",
  "恋人",
  "战车",
  "力量",
  "隐士",
  "命运之轮",
  "正义",
  "倒吊人",
  "死神",
  "节制",
  "恶魔",
  "高塔",
  "星星",
  "月亮",
  "太阳",
  "审判",
  "世界",
] as const;

export const SUITS = {
  权杖: "火",
  圣杯: "水",
  宝剑: "风",
  星币: "土",
} as const;

export const RANKS = [
  "Ace",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
  "侍从",
  "骑士",
  "皇后",
  "国王",
] as const;

/** 56 张小阿卡纳，命名形如 "权杖Ace"、"圣杯五"、"宝剑国王" */
export const MINOR_ARCANA: readonly string[] = (() => {
  const cards: string[] = [];
  for (const suit of Object.keys(SUITS)) {
    for (const rank of RANKS) {
      cards.push(`${suit}${rank}`);
    }
  }
  return cards;
})();

/** 全部 78 张牌池 */
export const ALL_CARDS: readonly string[] = [
  ...MAJOR_ARCANA,
  ...MINOR_ARCANA,
];

/** 大阿卡纳的元素归属（用于时段因子加权） */
export const MAJOR_ELEMENT: Record<string, "火" | "水" | "风" | "土"> = {
  愚者: "风",
  魔术师: "风",
  女祭司: "水",
  女皇: "土",
  皇帝: "火",
  教皇: "土",
  恋人: "风",
  战车: "水",
  力量: "火",
  隐士: "土",
  命运之轮: "火",
  正义: "风",
  倒吊人: "水",
  死神: "水",
  节制: "火",
  恶魔: "土",
  高塔: "火",
  星星: "风",
  月亮: "水",
  太阳: "火",
  审判: "火",
  世界: "土",
};

export type Element = "火" | "水" | "风" | "土";

/** 返回一张牌的元素归属；找不到返回 null */
export function cardElement(cardName: string): Element | null {
  if (cardName in MAJOR_ELEMENT) {
    return MAJOR_ELEMENT[cardName];
  }
  for (const [suit, element] of Object.entries(SUITS)) {
    if (cardName.startsWith(suit)) {
      return element as Element;
    }
  }
  return null;
}

export function isMajorArcana(cardName: string): boolean {
  return (MAJOR_ARCANA as readonly string[]).includes(cardName);
}
