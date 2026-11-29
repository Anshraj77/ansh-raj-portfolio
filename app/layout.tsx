import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { PortfolioChat } from '@/components/portfolio-chat'
import './globals.css'
import { site } from '@/lib/content'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Ansh Raj | AI & Software Engineering', template: '%s | Ansh Raj' },
  description: site.description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'Ansh Raj', title: 'Ansh Raj | AI & Software Engineering', description: site.description, url: '/' },
  twitter: { card: 'summary_large_image', title: 'Ansh Raj | AI & Software Engineering', description: site.description },
  icons: { icon: '/favicon.svg' },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- The root App Router layout applies to every route. */}
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try { document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark'); } catch {}" }} />
        <PortfolioChat modelConfigured={Boolean(process.env.OPENAI_API_KEY?.trim())}>{children}</PortfolioChat>
        <Analytics />
      </body>
    </html>
  )
}
