import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Providers from './providers';
import './globals.css';
import { defaultLocale, isRTL } from '@/i18n/routing';

// Bundle the locked font files without fetching Google CSS at build time.
const display = localFont({
  src: [
    { path: '../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2', weight: '300 600', style: 'normal' },
    { path: '../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2', weight: '300 600', style: 'italic' }
  ],
  display: 'swap',
  variable: '--font-display'
});

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '300 600',
  display: 'swap',
  variable: '--font-sans'
});

const arabic = localFont({
  src: '../../node_modules/@fontsource-variable/noto-sans-arabic/files/noto-sans-arabic-arabic-wght-normal.woff2',
  weight: '400 700',
  display: 'swap',
  variable: '--font-arabic'
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.dar-lemlih.com'),
  title: {
    default: 'Dar Lemlih — Le Miel de l\u2019Atlas',
    template: '%s · Dar Lemlih'
  },
  description:
    `Dar Lemlih crée des miels marocains d'exception depuis l'Atlas. Découvrez nos crus rares, nos rituels, et notre savoir-faire apicole ancestral.`,
  keywords: [
    'miel marocain',
    'apiculture de luxe',
    'honey morocco',
    'atlas honey',
    'dar lemlih',
    'عسل مغربي',
    'miel de terroir'
  ],
  openGraph: {
    title: 'Dar Lemlih — Le Miel de l\u2019Atlas',
    description:
      'Une apiculture marocaine de prestige : crus rares, analyses, et histoires de rucher.',
    url: 'https://www.dar-lemlih.com',
    siteName: 'Dar Lemlih',
    type: 'website',
    locale: 'fr_FR'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dar Lemlih — Le Miel de l\u2019Atlas',
    description: 'Miels marocains de prestige, sourcés avec rigueur et passion.',
    creator: '@darlemlih'
  },
  icons: {
    icon: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
    shortcut: '/favicon.ico'
  },
  manifest: '/site.webmanifest'
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0e11' },
    { color: '#f9f6f1' }
  ],
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const direction = isRTL(defaultLocale) ? 'rtl' : 'ltr';

  return (
    <html
      lang={defaultLocale}
      dir={direction}
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${arabic.variable}`}
    >
      <body className="min-h-screen bg-sand-25 font-sans text-charcoal-900 antialiased">
        <Providers>
          {children}
          <Analytics />
          <SpeedInsights />
        </Providers>
      </body>
    </html>
  );
}
