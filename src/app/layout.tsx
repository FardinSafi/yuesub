import type { Metadata } from "next";
import { JetBrains_Mono, Noto_Sans_HK } from "next/font/google";
import "./globals.css";

const notoSansHk = Noto_Sans_HK({
  variable: "--font-noto-sans-hk",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YueSub - Cantonese Subtitle Generator",
  description:
    "Generate timestamped Traditional Chinese subtitles with Jyutping and optional English translation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${notoSansHk.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
