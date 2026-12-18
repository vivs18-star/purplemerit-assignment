import type { Metadata } from "next";
import { AppProvider } from "@/lib/app-state";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creators.app — Login & Bookings",
  description: "Creator login, onboarding, and 1:1 call bookings dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#18171d]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
