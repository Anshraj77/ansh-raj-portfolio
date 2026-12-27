import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { CustomCursor } from '@/components/custom-cursor'
import { GlassField } from '@/components/glass-field'
import { InteractionPreferences } from '@/components/interaction-preferences'
import { PortfolioChat } from '@/components/portfolio-chat'
import { SakugaVfx } from '@/components/sakuga-vfx'
import './globals.css'
import { site } from '@/lib/content'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.title}`, template: '%s | Ansh Raj' },
  description: site.description,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.svg',
  },
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: site.name, title: `${site.name} | ${site.title}`, description: site.description, url: '/' },
  twitter: { card: 'summary_large_image', title: `${site.name} | ${site.title}`, description: site.description },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- The root App Router layout applies to every route. */}
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display:ital@0;1&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try { document.documentElement.classList.toggle('dark', localStorage.getItem('theme') !== 'light'); document.documentElement.toggleAttribute('data-reduce-motion', localStorage.getItem('portfolio-reduce-motion') === 'true'); var el = localStorage.getItem('portfolio-element'); if (el === 'arcane' || el === 'thunder' || el === 'solar') document.documentElement.dataset.element = el; } catch {}" }} />
        <InteractionPreferences>
          <GlassField />
          <PortfolioChat modelConfigured={Boolean(process.env.OPENAI_API_KEY?.trim())}>{children}</PortfolioChat>
          <SakugaVfx />
          <CustomCursor />
        </InteractionPreferences>
        <Analytics />
      </body>
    </html>
  )
}
