# DESIGN.md — 心境 Mindscape

> 在深夜里，把一面镜子轻轻递给你。月光是唯一的装饰，沉默是最大的余地。

---

## 1. Visual Theme & Atmosphere

**Style**：Lunar Editorial Dark（月光编辑暗色）
**Keywords**：深邃、月光、克制、纸感、留白、温度、星空、冥想
**Tone**：安静且有温度，深入而不沉重，神秘但不玄学 — **NOT** 赛博、霓虹、PUA、玄学、女巫、水晶球、塔罗牌典型紫色狂热
**Feel**：像在凌晨 2 点的窗边收到一封手写信，墨色未干，月光斜照。

**Interaction Tier**：
- 主体（首页 / 牌阵选择 / 历史 / 解读结果） — **L2 流畅交互**
- 抽牌仪式页 `/draw/[spread]` — **L3 沉浸体验**（爆点位）

**Dependencies**：
- CSS keyframes（基础动效）
- Framer Motion v11（3D 翻牌、AnimatePresence）
- IntersectionObserver（滚动 reveal，原生 API 不引库）
- ❌ 不引 GSAP / Three.js / Lenis — 保性能，避免 60 fps 红线

---

## 2. Color Palette & Roles

### 主题：暗色（默认）

```css
:root {
  /* ─── Backgrounds ─── */
  --bg: #0B0D17;                      /* 深空底色，非纯黑，留出层次 */
  --bg-elevated: #11141F;             /* 升起层（modal 底） */
  --surface: #181B2A;                 /* 卡片表面 */
  --surface-alt: #1F2336;             /* 交替 section / 历史条目 */
  --surface-hover: #242942;           /* 悬停态表面 */

  /* ─── Borders ─── */
  --border: rgba(232, 226, 213, 0.08);     /* 默认边框，月白 8% */
  --border-hover: rgba(232, 226, 213, 0.18); /* 悬停边框 */
  --border-strong: rgba(232, 226, 213, 0.24); /* 牌面边框 */

  /* ─── Text ─── */
  --text: #E8E2D5;                    /* 月白主文字（暖白，不是冷白） */
  --text-secondary: #A8A399;          /* 次文字，正文 */
  --text-tertiary: #6E6A62;           /* 三级文字，标签 / metadata */
  --text-quaternary: #4A4842;         /* 极次要文字（占位符） */

  /* ─── Accent — 月光暖金（主强调） ─── */
  --accent: #E8C885;                  /* 暮色金，CTA、链接、活跃态 */
  --accent-hover: #F0D49A;            /* 悬停时更亮 */
  --accent-muted: rgba(232, 200, 133, 0.12); /* 背景态 */

  /* ─── Accent2 — 雾紫（辅强调） ─── */
  --accent-2: #9B8FB0;                /* 雾紫，逆位 / 月相 */
  --accent-2-muted: rgba(155, 143, 176, 0.12);

  /* ─── RGB 辅助（rgba 时用） ─── */
  --bg-rgb: 11, 13, 23;
  --accent-rgb: 232, 200, 133;
  --accent-2-rgb: 155, 143, 176;
  --text-rgb: 232, 226, 213;

  /* ─── Semantic ─── */
  --success: #7FB17F;                 /* 苔绿，柔和不刺眼 */
  --error: #C77B7B;                   /* 陶土红，不告警 */
  --warning: #D4A574;                 /* 麦色，柔和 */
  --info: var(--accent-2);

  /* ─── 牌面专用 ─── */
  --card-back: linear-gradient(135deg, #1A1E2E 0%, #242942 100%); /* 牌背 */
  --card-face: #F5F0E5;               /* 牌面（米色纸感） */
  --card-ink: #2C2820;                /* 牌面文字（深棕墨色） */
  --card-gold: #B8945C;               /* 牌面金线装饰 */
}
```

### 主题：亮色（P1 阶段实现，先定义不启用）

```css
[data-theme="light"] {
  --bg: #FAF8F3;                      /* 米白 */
  --surface: #FFFFFF;
  --surface-alt: #F2EEE6;
  --border: rgba(44, 40, 32, 0.08);
  --text: #2C2820;                    /* 墨棕 */
  --text-secondary: #5C564B;
  --text-tertiary: #8E887C;
  --accent: #B8945C;                  /* 金棕（比暗色稍深以保对比） */
  --accent-2: #6B5F7D;                /* 深紫 */
}
```

### Color Rules

- ✅ 所有颜色通过 CSS 变量引用，**零硬编码 hex**（牌面图除外）
- ✅ 同一 section 内只用一个强调色（`--accent` 或 `--accent-2`，不混用）
- ✅ 暗色背景下文字对比度 ≥ 7:1（AAA），次文字 ≥ 4.5:1（AA）
- ✅ 强调色作 CTA 时面积 ≤ 屏幕 5%（克制原则）
- ❌ 禁用纯黑 `#000` 和纯白 `#FFF` — 永远走 token
- ❌ 禁用紫色饱和度 > 50%（避免典型塔罗女巫紫）

---

## 3. Typography Rules

### Font Stack

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Serif+SC:wght@400;500;700&family=Noto+Sans+SC:wght@400;500;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap');

:root {
  --font-display: 'Cormorant Garamond', 'Noto Serif SC', serif;  /* 仅 Hero / Logo */
  --font-serif: 'Noto Serif SC', 'Cormorant Garamond', serif;     /* 中文标题 */
  --font-sans: 'Noto Sans SC', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; /* 正文 */
  --font-mono: 'JetBrains Mono', 'SF Mono', Consolas, monospace;
}
```

### 字号阶梯

| Role | Font | Size (Desktop) | Size (Mobile) | Weight | Line Height | Letter Spacing |
|------|------|----------------|---------------|--------|-------------|----------------|
| Hero H1 | display | 72px (4.5rem) | 44px (2.75rem) | 500 | 1.15 | -0.02em |
| Section H2 | serif | 40px (2.5rem) | 28px (1.75rem) | 500 | 1.25 | -0.01em |
| H3 | serif | 24px (1.5rem) | 20px (1.25rem) | 500 | 1.35 | 0 |
| H4 | sans | 18px (1.125rem) | 16px (1rem) | 600 | 1.4 | 0 |
| Body Large | sans | 18px (1.125rem) | 16px (1rem) | 400 | 1.75 | 0.01em |
| Body | sans | 16px (1rem) | 15px (0.9375rem) | 400 | 1.75 | 0.02em |
| Body Small | sans | 14px (0.875rem) | 13px (0.8125rem) | 400 | 1.7 | 0.02em |
| Label / Eyebrow | sans | 12px (0.75rem) | 12px | 500 | 1.4 | 0.12em (uppercase) |
| Mono | mono | 13px (0.8125rem) | 12px | 400 | 1.5 | 0 |
| 牌名（卡片上） | serif | 22px (1.375rem) | 18px (1.125rem) | 500 | 1.3 | 0.02em |
| 牌位标签 | sans | 11px (0.6875rem) | 11px | 500 | 1.4 | 0.18em (uppercase) |

### Typography Rules

- ✅ **中文字体优先**：`font-family` 链中文字族在前，英文 fallback
- ✅ **行高 ≥ 1.7**（正文）/ ≥ 1.5（标题）— 呼吸感
- ✅ **字距 0.02em**（中文正文）— 中文渲染优化
- ✅ Hero H1 用 `Cormorant Garamond`（衬线 + 意大利体感），与 Noto Serif SC 中文混排
- ✅ Eyebrow 标签全大写 + letter-spacing 0.12em
- ❌ **NEVER use**：Arial / 微软雅黑 / 宋体（系统字体）/ Comic Sans / 装饰字体
- ❌ 禁止 `font-weight > 700`（粗体上限 700，避免堆压感）

### Text Decoration

按 `text-decoration-rules.md` 决策表对每个层级判断：

- **Hero H1**：✅ 渐变文字（月光金 → 雾紫）+ ✅ 极轻 glow（保"月晕"感）

  ```css
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 0 60px rgba(var(--accent-rgb), 0.15);
  ```

- **Section H2**：❌ 无渐变、❌ 无投影 — 仅滚动浮入（ScrollFloat）

- **正文 p**：❌ 任何装饰

- **牌名**：✅ 轻微 letter-spacing + ❌ 无投影（保纸感）

---

## 4. Component Stylings

### 4.1 Buttons

```css
/* ─── Primary ─── */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  background: var(--accent);
  color: var(--bg);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.02em;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 240ms cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 0 rgba(var(--accent-rgb), 0);
}
.btn-primary:hover {
  background: var(--accent-hover);
  box-shadow: 0 0 32px rgba(var(--accent-rgb), 0.25); /* 月晕 */
  transform: translateY(-1px);
}
.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 0 16px rgba(var(--accent-rgb), 0.2);
}
.btn-primary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
.btn-primary:disabled {
  background: var(--surface-alt);
  color: var(--text-tertiary);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

/* ─── Secondary (Ghost) ─── */
.btn-secondary {
  padding: 14px 28px;
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border-hover);
  border-radius: 10px;
  font: 500 15px/1 var(--font-sans);
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 240ms ease-out;
}
.btn-secondary:hover {
  background: var(--surface-hover);
  border-color: var(--border-strong);
}
.btn-secondary:active { transform: translateY(0.5px); }
.btn-secondary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

/* ─── Text Link ─── */
.btn-text {
  background: none;
  border: none;
  color: var(--accent);
  font-size: 15px;
  padding: 0;
  cursor: pointer;
  position: relative;
}
.btn-text::after {
  content: '';
  position: absolute;
  left: 0; bottom: -2px;
  width: 100%; height: 1px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 280ms cubic-bezier(0.65, 0, 0.35, 1);
}
.btn-text:hover::after {
  transform: scaleX(1);
  transform-origin: left;
}
```

### 4.2 Cards

```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 28px;
  transition: all 320ms cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}
.card::before {
  /* Spotlight 跟踪光 */
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    600px circle at var(--mx, 50%) var(--my, 50%),
    rgba(var(--accent-rgb), 0.08),
    transparent 40%
  );
  opacity: 0;
  transition: opacity 320ms;
  pointer-events: none;
}
.card:hover {
  background: var(--surface-hover);
  border-color: var(--border-hover);
  transform: translateY(-2px);
}
.card:hover::before { opacity: 1; }
.card:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

/* ─── 牌阵选择卡（特殊样式） ─── */
.card-spread {
  composes: card;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card-spread .spread-icon {
  width: 48px; height: 48px;
  color: var(--accent);
  opacity: 0.85;
  margin-bottom: 12px;
}
```

### 4.3 牌面组件（Tarot Card）

```css
.tarot-card {
  width: 200px;
  aspect-ratio: 2 / 3.5;        /* 标准塔罗比例 */
  border-radius: 12px;
  position: relative;
  transform-style: preserve-3d;
  cursor: pointer;
  user-select: none;
}

.tarot-card__inner {
  width: 100%; height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 800ms cubic-bezier(0.4, 0, 0.2, 1);
}
.tarot-card--flipped .tarot-card__inner {
  transform: rotateY(180deg);
}

.tarot-card__face,
.tarot-card__back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: inherit;
  box-shadow:
    0 0 0 1px var(--border-strong),
    0 20px 40px -10px rgba(0,0,0,0.5),
    0 0 60px -20px rgba(var(--accent-rgb), 0.15);
}

.tarot-card__back {
  background: var(--card-back);
  display: grid;
  place-items: center;
}
.tarot-card__back::after {
  /* 牌背 — 月相符号 */
  content: '◐';
  font-size: 56px;
  color: var(--accent);
  opacity: 0.6;
  text-shadow: 0 0 20px rgba(var(--accent-rgb), 0.3);
}

.tarot-card__face {
  background: var(--card-face);
  color: var(--card-ink);
  transform: rotateY(180deg);
  padding: 16px;
  display: flex;
  flex-direction: column;
}
.tarot-card__face--reversed {
  transform: rotateY(180deg) rotate(180deg); /* 逆位 */
}

.tarot-card__name {
  font-family: var(--font-serif);
  font-size: 18px;
  color: var(--card-ink);
  text-align: center;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--card-gold);
}
```

### 4.4 Input

```css
.input {
  width: 100%;
  padding: 14px 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text);
  font: 400 15px/1.5 var(--font-sans);
  letter-spacing: 0.02em;
  transition: all 200ms ease-out;
}
.input::placeholder { color: var(--text-quaternary); }
.input:hover { border-color: var(--border-hover); }
.input:focus {
  outline: none;
  border-color: var(--accent);
  background: var(--surface-alt);
  box-shadow: 0 0 0 4px rgba(var(--accent-rgb), 0.1);
}
.input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.textarea {
  composes: input;
  min-height: 120px;
  resize: vertical;
  line-height: 1.7;
}
```

### 4.5 Navigation

```css
.nav {
  position: fixed;
  top: 0;
  left: 0; right: 0;
  z-index: 100;
  padding: 16px 24px;
  transition: all 320ms ease-out;
  background: transparent;
}
.nav--scrolled {
  background: rgba(var(--bg-rgb), 0.7);
  backdrop-filter: blur(14px);   /* 不超过 14px，性能红线 */
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.nav__logo {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--text);
}
.nav__link {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: color 200ms;
}
.nav__link:hover { color: var(--text); }
.nav__link--active { color: var(--accent); }
```

### 4.6 Tags / Badges

```css
.tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  background: var(--accent-muted);
  color: var(--accent);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  border-radius: 999px;
  border: 1px solid rgba(var(--accent-rgb), 0.2);
}
.tag--secondary {
  background: var(--accent-2-muted);
  color: var(--accent-2);
  border-color: rgba(var(--accent-2-rgb), 0.2);
}
.tag--ghost {
  background: transparent;
  color: var(--text-tertiary);
  border-color: var(--border);
}
```

### 4.7 解读消息块（Reading Block）

```css
.reading {
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 1.85;             /* 阅读舒适度优先 */
  letter-spacing: 0.02em;
  color: var(--text-secondary);
}
.reading h3 {
  font-family: var(--font-serif);
  color: var(--text);
  margin: 2em 0 0.5em;
  font-size: 20px;
}
.reading blockquote {
  border-left: 2px solid var(--accent);
  padding-left: 16px;
  margin: 1.2em 0;
  color: var(--text);
  font-style: italic;
}
.reading code {
  font-family: var(--font-mono);
  background: var(--surface-alt);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.92em;
}
.reading__seed {
  display: inline-block;
  margin-top: 1.5em;
  padding: 8px 14px;
  background: var(--surface);
  border: 1px dashed var(--border);
  border-radius: 8px;
  font: 400 12px/1 var(--font-mono);
  color: var(--text-tertiary);
}
```

---

## 5. Layout Principles

### Container

```css
.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}
.container--narrow {        /* 阅读型 */
  max-width: 720px;
}
.container--wide {          /* 落地页 hero */
  max-width: 1400px;
}
```

### Spacing Scale（4px 基准，CLAUDE.md 规范一致）

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-8: 48px;
  --space-10: 64px;
  --space-12: 96px;
  --space-16: 128px;
  --space-20: 160px;

  /* 语义化 */
  --section-pad-y: var(--space-16);     /* section 上下内边距 */
  --section-pad-y-mobile: var(--space-10);
  --component-gap: var(--space-6);
  --card-pad: var(--space-6);
}
```

### Grid

```css
.grid-spreads {              /* 4 个牌阵卡片 */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-5);
}
.grid-cards {                /* 牌阵抽出的牌 */
  display: grid;
  place-items: center;
  gap: var(--space-5);
}
```

### Radii

```css
:root {
  --radius-sm: 6px;
  --radius-md: 10px;          /* 按钮 / 输入 */
  --radius-lg: 16px;          /* 卡片 */
  --radius-xl: 24px;          /* 大容器 / modal */
  --radius-full: 999px;
}
```

---

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| **Flat** | 无阴影 | Body 背景 / 大多数表面 |
| **Subtle** | `box-shadow: 0 1px 2px rgba(0,0,0,0.2);` | Nav scrolled / 输入框 |
| **Elevated** | `box-shadow: 0 8px 24px -8px rgba(0,0,0,0.4), 0 0 0 1px var(--border);` | Modal / Tooltip |
| **Floating** | `box-shadow: 0 20px 60px -20px rgba(0,0,0,0.6), 0 0 80px -40px rgba(var(--accent-rgb), 0.2);` | 牌面（带月晕） |
| **Glow** | `box-shadow: 0 0 32px rgba(var(--accent-rgb), 0.25);` | CTA hover（月光晕） |

**核心原则**：阴影**不是**装饰，是层级信号。同屏 ≤ 2 个 Elevated 元素。

---

## 7. Animation & Interaction

**Motion Philosophy**：克制、缓慢、有呼吸。每个动效都有"为什么"，不是为动而动。
**Tier**：L2（主体） + L3（仅 `/draw/[spread]`）

### Curves & Durations

```css
:root {
  /* Easings */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);          /* 主入场 */
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);    /* 次入场 */
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);        /* hover 切换 */
  --ease-tarot: cubic-bezier(0.65, 0, 0.35, 1);       /* 翻牌专用，前慢后快 */

  /* Durations */
  --dur-fast: 150ms;          /* hover 微反馈 */
  --dur-base: 240ms;          /* 按钮 / 链接 */
  --dur-medium: 400ms;        /* 卡片 hover / spotlight */
  --dur-slow: 800ms;          /* 翻牌 */
  --dur-ceremony: 2400ms;     /* 洗牌仪式 */
}
```

### 签名动效组合（满足 motion-library.md 6 类硬性要求）

| # | 类别 | 动效 | 实现 | 位置 |
|---|------|------|------|------|
| 1 | Text — Hero H1 | **SplitText + ShinyText** | 字符 stagger 0.05s + 月光斜扫 | 首页 Hero |
| 2 | Text — Section H2 | **ScrollFloat** | IntersectionObserver + translateY(20px) → 0 | 所有 section 标题 |
| 3 | Text — Body | **ScrollReveal** | 段落分行 stagger 显现 | PRD 介绍区 |
| 4 | 元素级 | **Magnet** | CTA 在 80px 范围内向鼠标偏移 8px | 首页主 CTA |
| 5 | 元素级 | **ClickSpark** | 点击溅出 6 个小星点 | 所有按钮 |
| 6 | Component | **SpotlightCard** | 卡片 hover 时跟随鼠标的径向光 | 牌阵选择 / 历史 |
| 7 | Background | **月相微光 Aurora** | CSS gradient + 极慢 background-position 飘移 | 首页全局 |

### L3 专属（仅 `/draw/[spread]`）

| 阶段 | 效果 | 实现 |
|------|------|------|
| 1. 净化 | 渐入仪式引语 + 呼吸光环 | CSS keyframes，2s |
| 2. 洗牌 | 78 张牌缩略沿椭圆轨道散落 → 汇聚 | Framer Motion stagger + ease-tarot |
| 3. 切牌 | 3 道分割光带从中心扫过 | clip-path 动画 |
| 4. 抽牌 | 选中的牌从牌堆中"飞出"到目标位 | Framer Motion layout animation |
| 5. 翻牌 | 3D rotateY(180deg) 逐张 | --dur-slow + --ease-tarot |
| 6. 揭示 | 牌面入场 + 牌名 BlurText | composed |

> 整个仪式 ~6-8 秒，可点击"跳过"加速到 1 秒。

### Entrance Animations

```css
/* SplitText keyframes（基础版） */
@keyframes split-text-enter {
  from { opacity: 0; transform: translateY(40%) rotateX(-30deg); }
  to   { opacity: 1; transform: translateY(0) rotateX(0); }
}
.hero-char {
  display: inline-block;
  opacity: 0;
  animation: split-text-enter 800ms var(--ease-out) forwards;
}

/* ShinyText（月光斜扫） */
@keyframes shiny-sweep {
  from { background-position: -200% 0; }
  to   { background-position: 200% 0; }
}
.hero-title {
  background: linear-gradient(
    100deg,
    var(--accent) 30%,
    rgba(255, 255, 255, 0.9) 50%,
    var(--accent) 70%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shiny-sweep 6s ease-in-out infinite;
}

/* 通用 fade-up */
@keyframes fade-up {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
.reveal {
  opacity: 0;
}
.reveal.is-visible {
  animation: fade-up 800ms var(--ease-out) forwards;
}
```

### Scroll Reveal（IntersectionObserver）

```js
// 全局 scroll-reveal 初始化（src/lib/scrollReveal.ts）
export function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
  );
  els.forEach((el) => io.observe(el));
}
```

### Background — Aurora 月相微光

```css
.aurora-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(at 20% 30%, rgba(var(--accent-rgb), 0.06), transparent 50%),
    radial-gradient(at 80% 70%, rgba(var(--accent-2-rgb), 0.05), transparent 50%),
    var(--bg);
  animation: aurora-drift 24s ease-in-out infinite;
}
@keyframes aurora-drift {
  0%, 100% { background-position: 0% 0%, 100% 100%, 0 0; }
  50%      { background-position: 10% 5%, 90% 95%, 0 0; }
}
```

### Magnet（CTA 磁吸）

```js
// 简化版，无依赖
export function magnetize(el, strength = 0.3) {
  el.addEventListener('pointermove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transform = 'translate(0, 0)';
  });
}
```

### Reduced Motion（必备降级）

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .hero-title { animation: none; background: var(--accent); -webkit-background-clip: text; color: transparent; }
  .aurora-bg  { animation: none; }
  .tarot-card__inner { transition: none; }
  /* 抽牌仪式：跳过动画，直接到揭牌结果 */
  .draw-ceremony { display: none; }
  .draw-ceremony--reduced { display: block; }
}
```

---

## 8. Do's and Don'ts

### ✅ Do

1. 用 `var(--token)` 引用每一个颜色、字号、间距、圆角
2. 中文标题用 `Noto Serif SC` / `Cormorant Garamond`，正文用 `Noto Sans SC`
3. 每个可交互元素都要有 `:hover` + `:focus-visible` + `:active` + `:disabled` 四态
4. 动画时长 ≤ 800ms（牌翻除外），曲线优先 `--ease-out`
5. 中文正文 `line-height: 1.7+` 和 `letter-spacing: 0.02em`
6. 重要 CTA 加月光 glow，但范围 ≤ 屏幕 5%
7. 卡片间使用 `--space-5`（24px）作为标准呼吸
8. 关键动效都要 `prefers-reduced-motion` 降级路径

### ❌ Don't

1. **NEVER** 使用纯黑 `#000000` 或纯白 `#FFFFFF` — 永远走 token
2. **NEVER** 在文案里出现"占卜""算命""预测命运""转运""灵签"
3. **NEVER** 使用饱和度 > 50% 的紫色（避免典型塔罗女巫色）
4. **NEVER** 用水晶球、女巫剪影、星盘、五芒星等 cliché 视觉
5. **NEVER** 在按钮上加多层阴影叠加（保持轻薄）
6. **NEVER** 用 `!important`（如果必须用，注释说明解决的层叠冲突）
7. **NEVER** 让中文标题用 `font-weight > 700`（视觉过重）
8. **NEVER** 在主体页用 GSAP / Three.js（仅 L3 抽牌页 Framer Motion 即可）
9. **NEVER** 同屏出现 > 1 个 Elevated 级别的阴影元素
10. **NEVER** 动画中堆叠 `filter: blur()` + `transform`（性能红线）
11. **NEVER** 使用 emoji 作为图标主体（仅文案点缀允许，最多 1 个/页）
12. **NEVER** 让强调色 `--accent` 在一屏内出现 > 3 次

---

## 9. Responsive Behavior

### Breakpoints

| Name | Width | Key Changes |
|------|-------|-------------|
| Mobile | < 768px | 单列、Hero 字号降至 44px、隐藏侧导航、抽牌动画简化 |
| Tablet | 768-1024px | 双列、Hero 字号 60px、保留主要动效 |
| Desktop | > 1024px | 全功能、3-4 列、所有动效 |
| Wide | > 1440px | container max 1400px，hero 字号 80px |

### Touch Targets

- 最小 44 × 44 px（含 padding）
- 按钮高度 ≥ 48px on mobile
- 链接之间间距 ≥ 8px

### Collapsing Strategy

- Hero CTA：desktop 横排 → mobile 纵向堆叠（gap 12px）
- 牌阵选择卡：desktop 4 列 → tablet 2 列 → mobile 1 列
- 抽牌仪式：desktop 椭圆轨道 → mobile 简化为垂直叠放
- 解读结果：desktop 双列（牌阵图 + 解读文）→ mobile 牌阵在上、解读在下

```css
/* 主断点 */
@media (max-width: 767px) {
  :root {
    --section-pad-y: var(--space-10);
  }
  .container { padding: 0 16px; }
  .grid-spreads { grid-template-columns: 1fr; }
  .nav { padding: 12px 16px; }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .grid-spreads { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 1024px) {
  .grid-spreads { grid-template-columns: repeat(4, 1fr); }
}
```

---

## 10. 核心页面低保真线框

### 10.1 首页 `/`（爆点位）

```
┌────────────────────────────────────────────────────────┐
│ 心境          牌阵   历史   关于            登录       │← nav (透明 → scroll 后 blur)
├────────────────────────────────────────────────────────┤
│                                                        │
│         ─── 一段安静的自我对话 ───       ← eyebrow     │
│                                                        │
│                                                        │
│   看见 你已经知道                                       │← Hero H1
│   但 尚未说出口的                          (SplitText  │
│                                                        │   + Shiny)
│                                                        │
│   ┌────────────────┐  ┌────────────────┐               │
│   │  开始一次抽牌  │  │  了解我们      │              │← CTA Magnet
│   └────────────────┘  └────────────────┘               │
│                                                        │
│    🌑 ◌ ◐ ◑ ◒ ◓ ◔ ● ◕  (月相微光背景循环)              │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│         选择适合你的牌阵                              │← Section H2 (ScrollFloat)
│         不是占卜，是给自己的一次提问                  │
│                                                        │
│   ┌───┐  ┌───┐  ┌───┐  ┌───┐                          │
│   │ 1 │  │ 3 │  │ 5 │  │10 │                          │← Spotlight cards
│   │张 │  │张 │  │张 │  │张 │                          │
│   │指 │  │时 │  │深 │  │局 │                          │
│   │引 │  │间 │  │度 │  │面 │                          │
│   │   │  │轴 │  │   │  │   │                          │
│   └───┘  └───┘  └───┘  └───┘                          │
│                                                        │
├────────────────────────────────────────────────────────┤
│  ◐  愚者 · 魔术师 · 女祭司 · 女皇 · 皇帝 · 教皇 ··· →   │← 78 张牌横滚带（marquee）
├────────────────────────────────────────────────────────┤
│  © 心境 Mindscape · 心理映照工具 · 仅供自我觉察使用    │
└────────────────────────────────────────────────────────┘
```

### 10.2 牌阵选择 `/spreads`

```
┌────────────────────────────────────────────────────────┐
│ ← 返回                                                 │
│                                                        │
│   选一种和自己说话的方式                              │
│                                                        │
│   ┌───────────────┐  ┌───────────────┐                │
│   │   ◯            │  │  ◯ ◯ ◯        │               │
│   │   单张牌       │  │  三牌阵       │               │
│   │                │  │               │               │
│   │   ~2 分钟      │  │  ~5 分钟      │               │
│   │   每日指引     │  │  时间轴 / 局面 │               │
│   └───────────────┘  └───────────────┘                │
│                                                        │
│   ┌───────────────┐  ┌───────────────┐                │
│   │   ◯◯ ◯ ◯◯      │  │  ✚ (10 张)    │               │
│   │   五牌阵菱形   │  │  凯尔特十字   │               │
│   │   ~7 分钟      │  │  ~12 分钟     │               │
│   └───────────────┘  └───────────────┘                │
└────────────────────────────────────────────────────────┘
```

### 10.3 抽牌仪式 `/draw/[spread]`（L3 爆点）

```
阶段 1：输入问题                阶段 2-5：洗牌 → 抽牌 → 翻牌
┌──────────────────┐           ┌──────────────────────────┐
│                  │           │                          │
│   你想问什么？   │           │     🌀  (呼吸光环)       │
│                  │           │                          │
│  ┌────────────┐  │   →       │   ◐  ◑ ◒ ◓ ◔ ◐ ◑ ◒      │
│  │ 文本输入框 │  │           │  (78 张牌椭圆散落)       │
│  └────────────┘  │           │                          │
│                  │           │   ┌──┐   ┌──┐   ┌──┐    │
│  最近一周你做了  │           │   │  │   │  │   │  │    │
│  或回避了什么？  │           │   │过│   │现│   │未│    │
│  (选填)          │           │   │去│   │在│   │来│    │
│                  │           │   └──┘   └──┘   └──┘    │
│  ┌────────────┐  │           │   (3D 翻牌依次进行)      │
│  │ 文本输入框 │  │           │                          │
│  └────────────┘  │           │   🌱 seed: 47291...      │
│                  │           │   🕐 夜晚 · 灵性活跃     │
│  ┌────────────┐  │           │                          │
│  │ 开始抽牌  →│  │           │  [跳过动画]              │
│  └────────────┘  │           │                          │
└──────────────────┘           └──────────────────────────┘
```

### 10.4 解读结果 `/reading/[id]`

```
┌────────────────────────────────────────────────────────┐
│ ← 返回                                                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│   ┌──┐  ┌──┐  ┌──┐         🔮 整体能量概览            │
│   │过│  │现│  │未│         这组牌讲的是一个从冲突   │
│   │去│  │在│  │来│         中转身、用柔软重建的故事 │
│   └──┘  └──┘  └──┘         …                          │
│                                                        │
│   权杖五  圣杯  星币三     ── 逐牌解读 ──             │
│   ⬆正位  骑士  ⬆正位                                  │
│         ⬆正位              🃏 权杖五（⬆正位）        │
│                            🔑 冲突、竞争、成长之痛    │
│                            📖 …                       │
│                                                        │
│   🌱 seed: 47291...        ──────────────────         │
│   🕐 夜晚抽取               🔗 牌间关系分析            │
│                            …                          │
│   [再抽一次] [保存]         ──────────────────         │
│                            🌀 综合解读                │
│                            ✨ 能量总结词：以柔克刚   │
│                            ──────────────────         │
│                            🕊️ 这三张牌里，          │
│                               哪张让你最不舒服？     │
│                                                        │
│  ── 本工具仅供自我觉察，不构成任何决策建议 ──         │
└────────────────────────────────────────────────────────┘
```

---

## 11. tailwind.config.ts（可直接复制）

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '24px', md: '24px' },
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1200px', '2xl': '1400px' },
    },
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-elevated': 'var(--bg-elevated)',
        surface: 'var(--surface)',
        'surface-alt': 'var(--surface-alt)',
        'surface-hover': 'var(--surface-hover)',
        border: 'var(--border)',
        'border-hover': 'var(--border-hover)',
        'border-strong': 'var(--border-strong)',
        text: 'var(--text)',
        'text-secondary': 'var(--text-secondary)',
        'text-tertiary': 'var(--text-tertiary)',
        'text-quaternary': 'var(--text-quaternary)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-muted': 'var(--accent-muted)',
        'accent-2': 'var(--accent-2)',
        'accent-2-muted': 'var(--accent-2-muted)',
        success: 'var(--success)',
        error: 'var(--error)',
        warning: 'var(--warning)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        'hero-d': ['4.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '500' }],
        'hero-m': ['2.75rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '500' }],
        'h2-d': ['2.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '500' }],
        'h2-m': ['1.75rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '500' }],
        eyebrow: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.12em', fontWeight: '500' }],
      },
      spacing: {
        section: 'var(--section-pad-y)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(0,0,0,0.2)',
        elevated: '0 8px 24px -8px rgba(0,0,0,0.4), 0 0 0 1px var(--border)',
        floating: '0 20px 60px -20px rgba(0,0,0,0.6), 0 0 80px -40px rgba(var(--accent-rgb), 0.2)',
        glow: '0 0 32px rgba(var(--accent-rgb), 0.25)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
        'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
        tarot: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      transitionDuration: {
        fast: '150ms',
        base: '240ms',
        medium: '400ms',
        slow: '800ms',
        ceremony: '2400ms',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'shiny-sweep': {
          from: { backgroundPosition: '-200% 0' },
          to: { backgroundPosition: '200% 0' },
        },
        'aurora-drift': {
          '0%, 100%': { backgroundPosition: '0% 0%, 100% 100%' },
          '50%': { backgroundPosition: '10% 5%, 90% 95%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 800ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shiny-sweep': 'shiny-sweep 6s ease-in-out infinite',
        'aurora-drift': 'aurora-drift 24s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 12. 与 PRD 的对应关系

| PRD 章节 | 本 DESIGN.md 体现 |
|---|---|
| §1 概述（自我觉察工具定位） | §1 Tone — NOT 占卜/玄学；§8 Don't #2 文案禁词 |
| §2 目标用户 20-35 岁泛人群 | 色板偏中性（不粉不蓝）、字体克制、暗色为主 |
| F-04 抽牌仪式动画 | §7 L3 专属六阶段；§4.3 .tarot-card 3D flip |
| F-06 AI 流式解读 | §4.7 .reading 样式；§7 BlurText 揭示 |
| F-11 响应式 | §9 完整断点策略 |
| 非功能 §6.4 可访问性 | §7 Reduced Motion；§9 触摸目标 44px |

---

**下一步**：用户审核本 DESIGN.md 后，进入 Phase C — 初始化 Next.js 项目骨架（Task #3）+ 开始实现 UI 组件。
