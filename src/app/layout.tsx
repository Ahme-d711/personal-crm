import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { AppProviders } from "@/components/providers/app-providers";
import { AppShell } from "@/components/layout/app-shell";
import { getDirection, type AppLocale } from "@/i18n/config";
import { DEFAULT_PALETTE, PALETTE_STORAGE_KEY } from "@/config/themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic-sans",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");
  return {
    title: {
      default: t("name"),
      template: `%s | ${t("name")}`,
    },
    description: t("tagline"),
  };
}

const paletteInitScript = `
(function() {
  try {
    var key = ${JSON.stringify(PALETTE_STORAGE_KEY)};
    var valid = ["default", "ocean", "forest", "violet"];
    var saved = window.localStorage.getItem(key);
    var palette = valid.indexOf(saved) !== -1 ? saved : ${JSON.stringify(DEFAULT_PALETTE)};
    document.documentElement.setAttribute("data-palette", palette);
  } catch (e) {
    document.documentElement.setAttribute("data-palette", ${JSON.stringify(DEFAULT_PALETTE)});
  }
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = (await getLocale()) as AppLocale;
  const messages = await getMessages();
  const direction = getDirection(locale);
  const fontVarClass =
    locale === "ar"
      ? `${ibmPlexArabic.variable} ${geistMono.variable} [--font-sans:var(--font-arabic-sans)]`
      : `${geistSans.variable} ${geistMono.variable} [--font-sans:var(--font-geist-sans)]`;

  return (
    <html
      lang={locale}
      dir={direction}
      data-palette={DEFAULT_PALETTE}
      suppressHydrationWarning
      className={`${fontVarClass} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
      </head>
      <body className="min-h-full bg-background font-sans text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders direction={direction}>
            <AppShell>{children}</AppShell>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
