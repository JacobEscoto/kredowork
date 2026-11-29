import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
import { siteUrl } from "@/lib/site-url";

const siteTitle = "KredoWork — Trabajo abierto, recompensas verificables";
const siteDescription =
  "KredoWork conecta equipos de infraestructura de Solana con contribuidores mediante tareas con alcance claro, revisión comunitaria y recompensas verificables.";

const schibstedGroteskSans = localFont({
  src: "./fonts/SchibstedGrotesk/SchibstedGrotesk-VariableFont_wght.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-headings",
  preload: true,
});

const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans/PlusJakartaSans-VariableFont_wght.woff2",
  weight: "400 600 700",
  style: "normal",
  display: "swap",
  variable: "--font-sans",
  preload: true,
});

const azeretMono = localFont({
  src: "./fonts/AzeretMono/AzeretMono-VariableFont_wght.woff2",
  weight: "400 600 700",
  style: "normal",
  display: "swap",
  variable: "--font-mono",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteTitle, template: "%s | KredoWork" },
  description: siteDescription,
  applicationName: "KredoWork",
  keywords: [
    "Solana",
    "infraestructura",
    "trabajo abierto",
    "recompensas",
    "Devnet",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "KredoWork",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
      </head>
      <body
        className={`${schibstedGroteskSans.className} ${plusJakartaSans.className} ${azeretMono.className} antialiased`}
      >
        <LanguageProvider>{children}</LanguageProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
