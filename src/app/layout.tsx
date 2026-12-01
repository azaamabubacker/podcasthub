import type { Metadata, Viewport } from 'next';
import { display, sans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://podcasthub.ae'),
  title: 'PodcastHub Studios',
};

export const viewport: Viewport = {
  themeColor: '#0a0c13',
  colorScheme: 'dark',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
