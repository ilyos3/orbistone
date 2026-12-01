import type{Metadata}from"next";
import{Inter,JetBrains_Mono}from"next/font/google";
import"./globals.css";
import{AppShell}from"@/components/layout/AppShell";
import{UserProfileProvider}from"@/context/UserProfileContext";
import{LanguageProvider}from"@/context/LanguageContext";
const inter=Inter({subsets:["latin"],variable:"--font-inter"});
const jetbrainsMono=JetBrains_Mono({subsets:["latin"],variable:"--font-jetbrains-mono"});
export const metadata:Metadata={title:"ORBISTONE — Global Finance & Portfolio Platform",description:"Institutional-grade financial analysis, company research, valuation modeling, and separated Actual/Simulated portfolio tracking."};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  return(<html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}><body className="font-sans antialiased bg-[#060d1f] text-slate-100"><LanguageProvider><UserProfileProvider><AppShell>{children}</AppShell></UserProfileProvider></LanguageProvider></body></html>);
}
