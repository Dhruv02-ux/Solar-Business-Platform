import type { Metadata } from "next";
import "./globals.css";
import { getSiteSettings } from "@/lib/data/store";
import { AppPreferencesProvider } from "@/lib/i18n/context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BackToTop } from "@/components/ui/primitives";
import { MobileQuickBar } from "@/components/public/media-carousels";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.businessName.startsWith("[") ? "Solar Platform" : settings.businessName}`,
    },
    description: settings.seoDescription,
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      type: "website",
      locale: "en_IN",
    },
  };
}

/** Inline theme bootstrap script to prevent light/dark FOUC on load */
const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem('solar_theme')||'system';var d=window.matchMedia('(prefers-color-scheme: dark)').matches;if(m==='dark'||(m==='system'&&d)){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang={settings.defaultLanguage} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-bg text-fg">
        <AppPreferencesProvider
          initialLanguage={settings.defaultLanguage}
          initialTheme={settings.defaultTheme}
        >
          <Navbar settings={settings} />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer settings={settings} />
          <MobileQuickBar settings={settings} />
          <BackToTop />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
