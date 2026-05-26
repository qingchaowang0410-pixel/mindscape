import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SessionProviderWrapper } from "@/components/providers/SessionProviderWrapper";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "心境 Mindscape — 看见你已经知道但尚未说出口的",
    template: "%s · 心境 Mindscape",
  },
  description:
    "一款基于塔罗符号体系的 AI 自我觉察工具。不预测命运，只递给你一面镜子。",
  keywords: ["自我觉察", "心境", "心灵指引", "塔罗", "Mindscape"],
  authors: [{ name: "Mindscape Team" }],
  openGraph: {
    title: "心境 Mindscape",
    description: "AI 心灵指引工具 · 看见你已经知道但尚未说出口的",
    type: "website",
    locale: "zh_CN",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0D17",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-bg text-text">
        <div className="aurora-bg" aria-hidden="true" />
        <SessionProviderWrapper>
          <Nav />
          <div className="flex-1 flex flex-col pt-14 md:pt-16">{children}</div>
          <Footer />
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
