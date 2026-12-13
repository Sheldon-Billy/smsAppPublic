import type { Metadata } from 'next';
import '../styles/globals.css';
import { StoreProvider } from '../providers/StoreProvider';
import { ThemeProvider } from '../providers/ThemeProvider';
import { PinLock } from '../components/ui/PinLock';

export const metadata: Metadata = {
  title: 'SMS Messages',
  description: 'Android SMS messaging app with M-PESA transaction simulator',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>
          <ThemeProvider>
            <PinLock>
              {children}
            </PinLock>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
