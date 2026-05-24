/**
 * 抽牌引擎公共 API
 * 业务层只 import 这里，不直接 import 子文件。
 */

export { drawCards } from "./draw";
export type {
  DrawnCard,
  DrawResult,
  DrawOptions,
  Orientation,
  TimeFactor,
} from "./draw";

export {
  SPREADS,
  P0_SPREADS,
  type SpreadKey,
  type SpreadDef,
  type Position,
} from "./spreads";

export {
  MAJOR_ARCANA,
  MINOR_ARCANA,
  ALL_CARDS,
  SUITS,
  RANKS,
  cardElement,
  isMajorArcana,
  type Element,
} from "./cards";

export { generateSeed } from "./rng";
