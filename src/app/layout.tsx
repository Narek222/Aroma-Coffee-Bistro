import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CafeProvider } from "@/components/cafe-provider";
import { CustomCursor } from "@/components/CustomCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aroma Coffee & Bistro — Խելացի ճաշացանկ",
  description:
    "Aroma Coffee & Bistro Երևանի խելացի QR ճաշացանկը։ Պատվիրեք սեղանից, հետևեք պատվերին և վայելեք թարմ սուրճը։",
  applicationName: "Aroma Coffee & Bistro",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Aroma Cafe",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2C1E16",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hy">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Armenian:wght@300..800&family=Noto+Serif+Armenian:wght@400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <CafeProvider>{children}</CafeProvider>
        <CustomCursor />
      </body>
    </html>
  );
}
