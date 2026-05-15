import type { Metadata, Viewport } from "next";
import "./globals.css";
import { QueryProvider } from "@/lib/providers";

export const metadata: Metadata = {
  title: "FLUX - Gerçek Zamanlı Sohbet",
  description: "Arkadaşlarınla anlık mesajlaş, medya paylaş, gruplar oluştur. FLUX ile bağlantıda kal.",
  keywords: ["chat", "messaging", "realtime", "group chat", "flux", "sohbet"],
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "FLUX - Gerçek Zamanlı Sohbet",
    description: "Arkadaşlarınla anlık mesajlaş, medya paylaş, gruplar oluştur.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#060708" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="antialiased w-full min-h-full">
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
