import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI献立アシスタント',
  description: 'AIが栄養バランスを考えた1日3食の献立を提案するアプリ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
