import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SPREADS, type SpreadKey } from "@/lib/tarot";
import { DrawFlow } from "./DrawFlow";

// Next.js 16: params 是 Promise，必须 await
type PageParams = Promise<{ spread: string }>;

export async function generateStaticParams() {
  return Object.keys(SPREADS).map((spread) => ({ spread }));
}

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { spread } = await params;
  const def = SPREADS[spread as SpreadKey];
  if (!def) return { title: "牌阵不存在" };

  return {
    title: `${def.name} · 抽牌`,
    description: def.description,
  };
}

export default async function DrawPage({ params }: { params: PageParams }) {
  const { spread } = await params;
  const def = SPREADS[spread as SpreadKey];
  if (!def) notFound();

  return (
    <main className="flex-1 px-4 md:px-6 py-12 md:py-16">
      <div className="container max-w-screen-lg mx-auto">
        <header className="text-center mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            {def.name} · {def.positions.length} 张 · ~{def.estimateMinutes}min
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-text font-medium">
            一次和自己的对话
          </h1>
        </header>

        <DrawFlow spreadKey={spread as SpreadKey} />
      </div>
    </main>
  );
}
