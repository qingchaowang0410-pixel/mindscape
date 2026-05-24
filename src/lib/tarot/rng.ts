/**
 * 可种子化的伪随机数生成器
 *
 * 用 mulberry32 算法：32-bit state、period ≈ 2^32、统计质量足够、零依赖。
 *
 * **注意：与 Python random.Random 不等价**。Python 用 Mersenne Twister，
 * 实现完全相同的输出需要数百行 MT19937 代码。我们选择 mulberry32 + 不同种子空间，
 * 把 TS 版作为生产实现的"事实标准"——Python 版仅作为算法参考。
 *
 * 如果未来需要跨语言复现（极少见），再升级到自实现的 MT19937。
 */

export interface SeededRng {
  /** [0, 1) 之间的 float */
  random(): number;
  /** 加权抽样：返回 weights 数组的索引 */
  weightedChoice(weights: number[]): number;
}

/**
 * 用 mulberry32 算法创建一个 PRNG。
 * 来源：https://stackoverflow.com/a/47593316
 */
export function createRng(seed: number): SeededRng {
  // 32-bit unsigned
  let state = seed >>> 0;

  function random(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function weightedChoice(weights: number[]): number {
    if (weights.length === 0) {
      throw new Error("weightedChoice requires non-empty weights");
    }
    const total = weights.reduce((sum, w) => sum + w, 0);
    if (total <= 0) {
      throw new Error("weightedChoice requires positive total weight");
    }
    const target = random() * total;
    let acc = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      if (target < acc) return i;
    }
    return weights.length - 1; // 浮点保险
  }

  return { random, weightedChoice };
}

/**
 * 用密码学强随机生成一个 32-bit seed。
 * Web Crypto 在浏览器和 Node 18+ 都可用。
 */
export function generateSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}
