#!/usr/bin/env node
/**
 * 切换 prisma/schema.prisma 的 datasource provider：sqlite ↔ postgresql
 *
 * 用法：
 *   node scripts/switch-db.mjs postgresql
 *   node scripts/switch-db.mjs sqlite
 *
 * 注意：切换 provider 后通常需要重新生成 migration（npx prisma migrate dev）。
 */

import { readFileSync, writeFileSync } from "node:fs";

const target = process.argv[2];
if (target !== "sqlite" && target !== "postgresql") {
  console.error("用法：node scripts/switch-db.mjs <sqlite|postgresql>");
  process.exit(1);
}

const schemaPath = "prisma/schema.prisma";
const text = readFileSync(schemaPath, "utf-8");

const next = text.replace(
  /(datasource db \{\s*provider\s*=\s*)"(sqlite|postgresql)"/,
  `$1"${target}"`,
);

if (text === next) {
  console.log(`schema.prisma 已经是 ${target}，无需修改`);
  process.exit(0);
}

writeFileSync(schemaPath, next, "utf-8");
console.log(`✅ schema.prisma datasource provider → ${target}`);
console.log("");
console.log("下一步：");
if (target === "postgresql") {
  console.log("  1. 设置 DATABASE_URL=postgresql://...");
  console.log("  2. 删掉 prisma/migrations/（SQLite 的 SQL 与 PG 不兼容）");
  console.log("  3. npx prisma migrate dev --name init  (生成新 PG migration)");
  console.log("  4. 提交新 migration 到 git");
  console.log("  生产部署用：npx prisma migrate deploy");
} else {
  console.log("  1. 设置 DATABASE_URL=file:./dev.db");
  console.log("  2. npx prisma migrate dev");
}
