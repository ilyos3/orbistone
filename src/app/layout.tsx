import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { UserProfileProvider } from "@/context/UserProfileContext";
import { LanguageProvider } from "@/context/LanguageContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: "ORBISTONE — Global Finance & Portfolio Platform",
  description:
    "Institutional-grade financial analysis, company research, valuation modeling, and separated Actual/Simulated portfolio tracking.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('orbistone-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = (saved === 'light' || saved === 'dark') ? saved : (prefersDark ? 'dark' : 'light');
    var root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-[var(--background)] text-[var(--foreground)]">
        <LanguageProvider>
          <UserProfileProvider>
            <AppShell>{children}</AppShell>
          </UserProfileProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
