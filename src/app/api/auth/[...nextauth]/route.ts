/**
 * Auth.js 路由处理器
 * 暴露 /api/auth/* 下所有 Auth.js 默认端点（signIn / signOut / callback / session / csrf 等）。
 */

import { handlers } from "@/auth";

export const { GET, POST } = handlers;
