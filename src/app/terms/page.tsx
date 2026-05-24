import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户协议",
};

export default function TermsPage() {
  return (
    <main className="flex-1 px-4 md:px-6 py-16 md:py-24">
      <article className="container max-w-2xl mx-auto prose-reading">
        <h1 className="font-serif text-3xl md:text-4xl text-text font-medium mb-2">
          用户协议
        </h1>
        <p className="text-text-tertiary text-sm mb-10">最后更新：2026 年 5 月 24 日</p>

        <p className="text-text font-medium border-l-2 border-accent pl-4">
          使用「心境 Mindscape」即表示你已阅读、理解并同意以下条款。
        </p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">1. 工具性质</h2>
        <p>
          「心境」是一款基于塔罗符号体系的
          <strong className="text-text">心理映照与自我觉察工具</strong>。
          所有解读由 AI 大模型生成，仅供个人反思与娱乐用途，
          <strong className="text-text">不构成任何医疗、法律、财务或人生决策建议</strong>。
        </p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">2. 不提供保证</h2>
        <p>
          AI 解读可能存在不准确、不合时宜或与你的真实情况不符的情况。我们不对解读结果的准确性、完整性、适用性作任何明示或暗示的保证。
          基于解读所做的任何决定，责任由你自己承担。
        </p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">3. 年龄要求</h2>
        <p>本服务面向 18 岁及以上用户。未成年人使用需在监护人同意下进行。</p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">4. 禁止行为</h2>
        <ul className="space-y-2">
          <li>使用本服务从事违法、违反公序良俗或损害他人利益的活动</li>
          <li>通过技术手段绕过限流、滥用 API、爬取数据</li>
          <li>冒充他人身份或恶意攻击系统</li>
        </ul>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">5. 心理健康声明</h2>
        <p>
          如果你正在经历严重的情绪困扰或自伤意念，请立即寻求专业帮助：
        </p>
        <ul className="space-y-1 not-italic">
          <li>📞 全国心理援助热线：<strong>400-161-9995</strong></li>
          <li>📞 北京心理危机研究与干预中心：<strong>010-82951332</strong></li>
        </ul>
        <p>
          AI 解读不能替代任何专业心理咨询或医疗服务。
        </p>

        <h2 className="font-serif text-xl text-text mt-8 mb-3 font-medium">6. 服务变更</h2>
        <p>
          我们保留在合理通知后修改、暂停或终止服务的权利。重大条款变更会在站内显著位置告知。
        </p>

        <p className="text-text-tertiary text-sm italic mt-12">
          继续使用本服务即表示你同意上述条款。
        </p>
      </article>
    </main>
  );
}
