import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { InteractionPreferences } from '@/components/interaction-preferences'
import { PortfolioChat } from '@/components/portfolio-chat'
import './globals.css'
import { site } from '@/lib/content'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Ansh Raj | Project Coordination, BA & AI Engineering', template: '%s | Ansh Raj' },
  description: site.description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'Ansh Raj', title: 'Ansh Raj | Project Coordination, BA & AI Engineering', description: site.description, url: '/' },
  twitter: { card: 'summary_large_image', title: 'Ansh Raj | Project Coordination, BA & AI Engineering', description: site.description },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- The root App Router layout applies to every route. */}
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try { const t = localStorage.getItem('theme'); document.documentElement.classList.toggle('dark', t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.toggleAttribute('data-reduce-motion', localStorage.getItem('portfolio-reduce-motion') === 'true'); } catch {}" }} />
        <InteractionPreferences><PortfolioChat modelConfigured={Boolean(process.env.OPENAI_API_KEY?.trim())}>{children}</PortfolioChat></InteractionPreferences>
        <Analytics />
      </body>
    </html>
  )
}
