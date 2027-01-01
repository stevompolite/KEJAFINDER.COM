import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
  title: {
    default: "Smart Rent — Find a rental in Kenya",
    template: "%s | Smart Rent",
  },
  description:
    "Search verified rental homes, apartments and houses for rent in Kenya. Browse properties and moving or cleaning services on Smart Rent.",
  keywords: [
    "houses for rent in Kenya",
    "apartments for rent Nairobi",
    "rental homes Kenya",
    "property for rent",
    "Smart Rent",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    siteName: "Smart Rent",
    title: "Smart Rent — Find a rental in Kenya",
    description:
      "Discover verified rental homes and apartments across Kenya.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Rent — Find a rental in Kenya",
    description:
      "Discover verified rental homes and apartments across Kenya.",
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
