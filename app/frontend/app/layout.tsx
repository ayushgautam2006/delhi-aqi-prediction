import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Delhi AQI Forecast — Model Dashboard',
  description: 'Weather + NCR pollution data merged, modeled, and forecast for Delhi AQI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-haze-gradient text-ink min-h-screen">
        {children}
      </body>
    </html>
  );
}
