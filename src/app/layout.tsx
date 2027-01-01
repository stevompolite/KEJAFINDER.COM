import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PwaSetup from "@/components/PwaSetup";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kejafinder-com-5c9b.vercel.app"),
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/smart-rent-192.png", sizes: "192x192", type: "image/png" },
      { url: "/smart-rent-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/smart-rent-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Smart Rent",
  },
  title: {
    default: "Smart Rent Kenya | Houses, Apartments & Rentals",
    template: "%s | Smart Rent",
  },
  description:
    "Smart Rent is Kenya's trusted countrywide rental marketplace for houses, apartments, villas and homes to rent across all 47 counties. Browse verified properties and connect with trusted moving and cleaning service providers.",
  keywords: [
    "houses for rent in Kenya",
    "apartments for rent Nairobi",
    "rental homes Kenya",
    "property for rent in Kenya",
    "houses to let Kenya",
    "rentals across Kenya",
    "moving services Kenya",
    "cleaning services Kenya",
    "Smart Rent",
    "Smart Rent Kenya",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    siteName: "Smart Rent",
    title: "Smart Rent Kenya | Houses, Apartments & Rentals",
    description:
      "Find houses, apartments and rental homes across Kenya's 47 counties. Compare verified listings and trusted moving or cleaning services.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Rent Kenya | Houses, Apartments & Rentals",
    description:
      "Find houses, apartments and rental homes across Kenya's 47 counties. Compare verified listings and trusted moving or cleaning services.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        {children}
        <PwaSetup />
      </body>
    </html>
  );
}
