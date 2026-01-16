"use client"

import type React from "react"
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { useLanguage } from "../hooks/use-language"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { language } = useLanguage()

  const fontFamily = language === 'ar' ? notoArabic.style.fontFamily : geist.style.fontFamily

  return (
    <html lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <body className={`antialiased dark bg-background text-foreground`} style={{ fontFamily }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
