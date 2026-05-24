import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "隐私政策",
};

export default function PrivacyPage() {
  return (
    <main className="flex-1 px-4 md:px-6 py-16 md:py-24">
      <article className="container max-w-2xl mx-auto prose-reading">
        <h1 className="font-serif text-3xl md:text-4xl text-text font-medium mb-2">
          隐私政策
        </h1>
        <p className="text-text-tertiary text-sm mb-10">最后更新：2026 年 5 月 24 日</p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">我们收集什么</h2>
        <ul className="space-y-2">
          <li>抽牌时你输入的「问题」和「行为锚点」文本（用于发送给 AI 解读模型）</li>
          <li>抽牌的随机种子（seed）与抽到的牌面，便于你后续复现</li>
          <li>登录后：手机号（仅用于验证码登录）+ 抽牌历史记录（存储于阿里云数据库）</li>
          <li>必要的访问日志（IP、UserAgent、访问时间），用于防止滥用</li>
        </ul>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">我们不收集什么</h2>
        <ul className="space-y-2">
          <li>真实姓名、身份证号、住址、邮箱、社交账号</li>
          <li>支付信息（MVP 阶段无付费功能）</li>
          <li>设备唯一标识符、地理位置、通讯录、相册</li>
        </ul>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">数据如何使用</h2>
        <ul className="space-y-2">
          <li>你的「问题」和「锚点」会发送给 AI 模型（DeepSeek）用于生成解读，模型供应商按其隐私条款处理</li>
          <li>抽牌历史仅在你登录后存储；未登录时数据仅存在你的浏览器内</li>
          <li>不会出售、出借或用于广告投放</li>
        </ul>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">你的权利</h2>
        <ul className="space-y-2">
          <li>随时删除任意一条占卜历史</li>
          <li>注销账号时所有关联数据 30 天内永久删除</li>
        </ul>

        <p className="text-text-tertiary text-sm italic mt-12">
          有任何疑问可通过 about 页面提供的联系方式与我们沟通。
        </p>
      </article>
    </main>
  );
}
