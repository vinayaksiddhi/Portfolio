import { spaceGrotesk, instrumentSerif, dmMono } from './fonts'
import './globals.css'
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider'
import PublicChrome from '@/components/ui/PublicChrome'

export const metadata = {
  metadataBase: new URL('https://siddhivinayak-portfolio.vercel.app'),
  title: 'Siddhi Vinayak — Portfolio Index',
  description:
    'Editorial developer portfolio of Siddhi Vinayak, B.Tech CSE student at BMSIT&M, full-stack developer, and blockchain explorer based in Bengaluru.',
  openGraph: {
    title: 'Siddhi Vinayak — Portfolio Index',
    description:
      'Full-stack web apps, real-time hackathon platforms, and smart-contract systems built by Siddhi Vinayak (CSE, BMSIT&M).',
    url: 'https://siddhivinayak-portfolio.vercel.app',
    siteName: 'Siddhi Vinayak',
    locale: 'en_IN',
    type: 'website',
  },
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${dmMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-paper text-ink overflow-x-clip antialiased font-sans"
      >
        <SmoothScrollProvider>
          <PublicChrome />
          <div className="paper-grain" aria-hidden="true" />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  )
}
