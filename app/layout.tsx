import type { Metadata } from 'next'
import './globals.css'
import { IframeLoggerInit } from '@/components/IframeLoggerInit'

export const metadata: Metadata = {
  title: 'AI Image Generator',
  description: 'Transform text prompts into visual artwork with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <IframeLoggerInit />
        {children}
      </body>
    </html>
  )
}
