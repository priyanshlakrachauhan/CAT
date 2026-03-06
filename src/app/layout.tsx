import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: "CAT Quest: The Scholar's Journey",
  description: 'A gamified CAT exam preparation experience with D&D fantasy theme. Master Quantitative Aptitude, VARC, and LRDI through epic quests.',
  keywords: ['CAT exam', 'MBA prep', 'gamified learning', 'quantitative aptitude', 'VARC', 'LRDI'],
  openGraph: {
    title: "CAT Quest: The Scholar's Journey",
    description: 'Conquer the CAT exam through epic quests across Ice World, Fire World, and Jungle World.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-fantasy-dark text-white antialiased min-h-screen">
        <div className="fixed inset-0 bg-stars pointer-events-none z-0" aria-hidden="true" />
        <div className="relative z-10">
          {children}
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#e2e8f0',
              border: '1px solid rgba(139, 92, 246, 0.4)',
              fontFamily: 'Inter, system-ui, sans-serif',
            },
            success: {
              iconTheme: { primary: '#22c55e', secondary: '#1a1a2e' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#1a1a2e' },
            },
          }}
        />
      </body>
    </html>
  )
}
