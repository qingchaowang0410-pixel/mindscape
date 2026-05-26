/**
 * Auth.js v5 主配置
 *
 * Strategy：JWT session（cookie 存 JWT，无 server-side session 表）
 * Provider：Credentials（手机号 + 验证码）—— 验证码已在 /api/auth/sms/send 里
 * 写入 VerificationCode 表；这里只校验。
 *
 * 暴露：
 * - handlers (GET/POST 给 [...nextauth]/route.ts)
 * - signIn / signOut / auth（在 server component / server actions 里用）
 */

import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/db/client";
import { hashCode } from "@/lib/auth/codes";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone: string;
      nickname: string | null;
    } & DefaultSession["user"];
  }
}

const PhoneCodeSchema = z.object({
  phone: z.string().regex(/^1\d{10}$/, "手机号格式不正确"),
  code: z.string().regex(/^\d{6}$/, "验证码格式不正确"),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 /* 7 天 */ },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "phone-code",
      credentials: {
        phone: { label: "手机号", type: "tel" },
        code: { label: "验证码", type: "text" },
      },
      async authorize(rawCredentials) {
        const parsed = PhoneCodeSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { phone, code } = parsed.data;
        const codeHash = hashCode(code);
        const now = new Date();

        // 查找最近一条未消耗、未过期、哈希匹配的验证码
        const record = await prisma.verificationCode.findFirst({
          where: {
            phone,
            codeHash,
            consumed: false,
            expiresAt: { gt: now },
          },
          orderBy: { createdAt: "desc" },
        });

        if (!record) return null;

        // 消耗验证码（事务）+ 找用户或创建
        const user = await prisma.$transaction(async (tx) => {
          await tx.verificationCode.update({
            where: { id: record.id },
            data: { consumed: true },
          });

          return tx.user.upsert({
            where: { phone },
            update: {},
            create: { phone },
          });
        });

        return {
          id: user.id,
          phone: user.phone,
          nickname: user.nickname,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.phone = (user as { phone: string }).phone;
        token.nickname = (user as { nickname: string | null }).nickname;
      }
      return token;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub ?? "";
        session.user.phone = (token.phone as string) ?? "";
        session.user.nickname = (token.nickname as string | null) ?? null;
      }
      return session;
    },
  },
});
