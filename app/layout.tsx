import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://jeonggakbo.vercel.app"),
  title: "정가크보 | 정가 그 이상은 받지 않는 티켓·포토카드 마켓",
  description: "야구 티켓과 포토카드를 정가로만 안전하게 거래하는 팬 마켓",
  openGraph: {
    title: "정가크보",
    description: "정가 그 이상은 받지 않는 티켓·포토카드 마켓",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "정가크보",
    description: "정가 그 이상은 받지 않는 티켓·포토카드 마켓",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800&family=Noto+Sans+KR:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-navy-deep text-chalk font-body">{children}</body>
    </html>
  );
}
