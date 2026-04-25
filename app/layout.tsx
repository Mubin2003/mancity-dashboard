import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manchester City FC - Club Management System",
  description: "Comprehensive club management system for Manchester City Football Club. Manage players, matches, staff, trophies, and training sessions.",
  keywords: ["Manchester City", "MCFC", "Football", "Club Management", "Premier League"],
  authors: [{ name: "Manchester City FC" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Manchester City FC - Club Management System",
    description: "Comprehensive club management system for Manchester City Football Club",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              fontFamily: 'var(--font-geist-sans)',
            },
          }}
        />
      </body>
    </html>
  );
}
