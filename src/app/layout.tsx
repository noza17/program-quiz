import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "プログラミング用語ガチャ",
  description: "JavaScriptの用語や使い方をガチャ感覚で学べるミニアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
