import type { Metadata } from "next";
import { Assistant } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const assistant = Assistant({
  variable: "--font-assistant",
  subsets: ["latin", "hebrew"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Social Intelligence Platform",
  description: "פלטפורמת מחקר מתחרים וניתוח תוכן בסושיאל מדיה",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${assistant.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-assistant)]">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
