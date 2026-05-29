/**
 * Auth.js v5 主配置 —— 邮箱 Magic Link 版（B 路径，免费栈）
 *
 * Adapter：PrismaAdapter，写 Account / Session / VerificationToken / User
 * Provider：自定义 EmailProvider（用 Resend 发 magic link）
 * Session：JWT（无 DB 往返，更省 Vercel serverless 函数时间）
 *
 * 暴露：handlers / signIn / signOut / auth
 */

import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db/client";
import { sendEmail } from "@/lib/email/resend";
import {
  magicLinkHtml,
  magicLinkSubject,
  magicLinkText,
} from "@/lib/email/templates";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      nickname: string | null;
    } & DefaultSession["user"];
  }
}

const MAGIC_LINK_TTL_MS = 10 * 60 * 1000; // 10 分钟

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 /* 30 天 */ },
  pages: { signIn: "/login", verifyRequest: "/login?check=email" },
  providers: [
    {
      // 自定义 Email provider —— 不依赖 nodemailer，发送走 Resend HTTP API
      id: "email",
      name: "Email",
      type: "email",
      maxAge: MAGIC_LINK_TTL_MS / 1000,
      // 不需要 server / from，因为我们覆写了 sendVerificationRequest
      server: {} as never,
      from: process.env.AUTH_EMAIL_FROM ?? "noreply@localhost",
      async sendVerificationRequest({ identifier, url }) {
        const result = await sendEmail({
          to: identifier,
          subject: magicLinkSubject(),
          html: magicLinkHtml({
            url,
            email: identifier,
            expiresInMinutes: MAGIC_LINK_TTL_MS / 60000,
          }),
          text: magicLinkText({
            url,
            email: identifier,
            expiresInMinutes: MAGIC_LINK_TTL_MS / 60000,
          }),
        });
        if (!result.ok) {
          throw new Error(result.error ?? "邮件发送失败");
        }
      },
    },
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
        token.nickname = (user as { nickname?: string | null }).nickname ?? null;
      }
      return token;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub ?? "";
        session.user.email = (token.email as string) ?? "";
        session.user.nickname = (token.nickname as string | null) ?? null;
      }
      return session;
    },
  },
});
