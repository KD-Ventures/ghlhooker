import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://ghlhooker.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "GHL Hooker — dead-simple webhook tester for Go High Level",
  description:
    "Paste your Go High Level Inbound Webhook URL, one-click the contact fields you need, and fire a test payload so GHL can capture and map your fields. No Postman account, no auth headers required.",
  keywords: [
    "Go High Level webhook",
    "GHL webhook tester",
    "inbound webhook",
    "GHL workflow trigger",
    "webhook payload",
  ],
  openGraph: {
    title: "GHL Hooker — webhook tester for Go High Level",
    description:
      "Paste a webhook URL, click the GHL fields you want, send a test payload. Simpler than Postman.",
    url: siteUrl,
    siteName: "GHL Hooker",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
