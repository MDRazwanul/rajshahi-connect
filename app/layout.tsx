import type { ReactNode } from 'react';
import { Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';

const bengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '700'],
});

export const metadata = {
  title: 'Rajshahi Connect',
  description: 'একজন অচেনা মানুষের সাথে কথা বলুন',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <body className={bengali.className}>{children}</body>
    </html>
  );
}