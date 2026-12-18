import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { WalletProvider } from "@/context/WalletContext";
import { AuthProvider } from "@/context/AuthContext";
import { AiAssistantProvider } from "@/context/AiAssistantContext";
import { SearchProvider } from "@/lib/store/search-store.tsx";
import { AiAssistantSheet } from "@/components/assistant/AiAssistantSheet";
import { MobileBottomNav } from "@/components/mobile/MobileBottomNav";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Bharat Rail — India's Next-Gen Railway Booking & Command Platform",
  description:
    "Race-condition-free Tatkal booking, live 72-berth chart vacancy, 1-stop connecting routes, PNR command center, e-catering, and station hospitality.",
  manifest: "/manifest.json",
  icons: {
    icon: "/brand/bharat-rail-icon.png",
    apple: "/brand/bharat-rail-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bharat Rail",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F7FC" },
    { media: "(prefers-color-scheme: dark)", color: "#060D1F" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('irctc_theme');
    var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <WalletProvider>
              <AuthProvider>
                <SearchProvider>
                  <AiAssistantProvider>
                    <main>{children}</main>
                    <Suspense fallback={null}>
                      <AiAssistantSheet />
                      <MobileBottomNav />
                    </Suspense>
                  </AiAssistantProvider>
                </SearchProvider>
              </AuthProvider>
            </WalletProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
