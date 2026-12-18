import type { Viewport } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { PostHogProvider } from '@/components/analytics/PostHogProvider';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import '@/styles/global.css';

// Fonts from the Stitch mockups, used at all widths. global.css maps them to body and headings.
const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata = { title: {
  default: 'Vocab - Intelligence',
  template: '%s | Vocab - Intelligence',
}, icons: {
  icon: '/assets/logo/logo-light-mode.png',
  apple: '/assets/logo/logo-light-mode.png',
}, appleWebApp: {
  capable: true,
  statusBarStyle: 'black-translucent',
  title: 'Vocab',
} };

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f9fd' },
    { media: '(prefers-color-scheme: dark)', color: '#0b121e' },
  ],
};

export default async function RootLayout(props: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={`${outfit.variable} ${plusJakartaSans.variable}`}>
      <body suppressHydrationWarning className="font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <PostHogProvider>
              {props.children}
              <Toaster />
              <InstallPrompt />
              <ServiceWorkerRegister />
            </PostHogProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
