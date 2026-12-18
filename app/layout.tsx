import type { Metadata } from "next";
import "./globals.css";
import "@/components/receiver-experience.css";

export const metadata: Metadata = {
  title: "GiftFlow — 把心意，做成一份惊喜",
  description: "用 AI 灵感、精致模板和互动动画，制作一张专属于你的电子贺卡。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
