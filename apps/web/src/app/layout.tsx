import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import './globals.css'
import { AuthProvider } from '@/providers/auth-provider'
import { ThemeProvider } from '@/providers/theme-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Kupi Auto - Buy & Sell Cars in Bosnia & Herzegovina',
  description: 'The leading marketplace for used cars, motorcycles, and vans in BiH. Find your perfect vehicle or sell your car quickly and easily.',
  keywords: 'cars, motorcycles, vans, Bosnia Herzegovina, used cars, buy car, sell car, automobili, motori',
  authors: [{ name: 'Kupi Auto' }],
  creator: 'Kupi Auto',
  publisher: 'Kupi Auto',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://kupi-auto.vercel.app'),
  openGraph: {
    type: 'website',
    locale: 'bs_BA',
    url: '/',
    title: 'Kupi Auto - Buy & Sell Cars in Bosnia & Herzegovina',
    description: 'The leading marketplace for used cars, motorcycles, and vans in BiH.',
    siteName: 'Kupi Auto',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kupi Auto - Buy & Sell Cars in Bosnia & Herzegovina',
    description: 'The leading marketplace for used cars, motorcycles, and vans in BiH.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale || 'bs'} suppressHydrationWarning>
      <body className={inter.className}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <AuthProvider>
              {children}
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}