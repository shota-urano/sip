import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navigation } from "@/components/Navigation";
import { NotificationInitializer } from "@/components/NotificationInitializer";
import { Toaster } from "@/components/ui/toaster";

export const viewport: Viewport = { themeColor: "#0ea5e9" };

export const metadata: Metadata = {
  title: "Sip — 水分摂取リマインダー",
  description: "1タップで記録。通知で習慣化。",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sip",
  },
  icons: {
    apple: "/icon-192x192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased bg-slate-50">
        <AppProvider>
          <NotificationInitializer />
          <main className="min-h-screen pb-20 max-w-md mx-auto">{children}</main>
          <Navigation />
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
