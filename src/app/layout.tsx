import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "웹툰 리캡 | 나의 웹툰 기록을 한눈에",
  description: "한달 혹은 1년간의 웹툰 시청 기록을 요약하여 한눈에 보여주는 웹 서비스",
  keywords: "웹툰, 리캡, 기록, 통계, 네이버웹툰, 카카오페이지",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKR.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[var(--font-noto-sans-kr)] min-w-[1280px]">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
