import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { AuthProvider } from "@/components/auth/AuthProvider";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: {
    default: "IdeaForge — Платформа идей и стартапов",
    template: "%s | IdeaForge"
  },
  description:
    "Публикуйте идеи, оценивайте проекты и находите людей для совместной реализации стартапов.",
  applicationName: "IdeaForge",
  keywords: [
    "стартапы",
    "идеи",
    "проекты",
    "инновации",
    "предпринимательство",
    "сообщество"
  ]
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090B12"
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ru">
      <body className={inter.variable}>
        <AuthProvider>
          <AppShell>
            {children}
          </AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}