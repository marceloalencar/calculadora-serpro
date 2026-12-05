import { Inter } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
 
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Simulador de salário SERPRO',
  description: 'Simulador de salário da carreira PGCS do SERPRO',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>{children}</body>
      <GoogleAnalytics gaId="G-DVDJMP7TFP"/>
      
    </html>
  )
}
