# ─────────────────────────────────────────────────────────────
# 心境 Mindscape — 生产镜像
#
# 多阶段构建：
#   1. deps   — 仅装依赖（缓存层）
#   2. builder — npm run build + Prisma generate
#   3. runner  — 最小运行时镜像（standalone + 静态资源）
#
# 最终镜像 ~150 MB（节点 20 alpine 基础 + Next.js standalone）
# ─────────────────────────────────────────────────────────────

# ── 1. 依赖层 ──
FROM node:20-alpine AS deps
WORKDIR /app

# 国内镜像（如需）
RUN npm config set registry https://registry.npmmirror.com && \
    npm config set fetch-retries 5

COPY package.json package-lock.json* ./
COPY prisma ./prisma

# PRISMA_ENGINES_MIRROR 让 prisma postinstall 走国内 CDN
ENV PRISMA_ENGINES_MIRROR=https://registry.npmmirror.com/-/binary/prisma
RUN npm ci --no-audit

# ── 2. 构建层 ──
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 生成 Prisma 客户端 + 构建 Next.js
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate
RUN npm run build

# ── 3. 运行层 ──
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# 非 root 用户运行
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# standalone 输出 + 静态资源 + prisma 引擎
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client

USER nextjs

EXPOSE 3000

# 健康检查：每 30s 探测一次 /api/health
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --quiet --spider http://localhost:3000/api/health || exit 1

# Next.js standalone 的入口
CMD ["node", "server.js"]
