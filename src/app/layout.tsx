import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Doutor Performance Mentoring", template: "%s · Doutor Performance" },
  description: "Área exclusiva do mentorado Doutor Performance Mentoring.",
  applicationName: "DP Mentoring",
  appleWebApp: { capable: true, title: "DP Mentoring", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
