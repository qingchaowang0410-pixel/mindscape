/**
 * Prisma client 单例
 *
 * Next.js 在 dev 模式下因为 HMR 会频繁重新执行模块；如果每次都 new PrismaClient
 * 会很快耗尽数据库连接。把 client 挂到 globalThis 上，确保只创建一次。
 *
 * 生产环境（Next.js Node runtime）下 module 只 evaluate 一次，挂全局也无害。
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
