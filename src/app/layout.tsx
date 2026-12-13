import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Dr. Performance Mentoring", template: "%s · Dr. Performance" },
  description: "Plataforma de cursos e mentoria Dr. Performance.",
  appleWebApp: { capable: true, title: "Dr. Performance", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#12324f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
