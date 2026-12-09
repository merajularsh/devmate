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

const description =
  "Paste your code and get an instant AI review: bugs, security issues and a fixed version, with a 1-10 code score.";

export const metadata: Metadata = {
  metadataBase: new URL("https://devmate-gamma.vercel.app"),
  title: "DevMate – AI Code Reviewer",
  description,
  // What WhatsApp, LinkedIn and other apps show when someone shares the link
  openGraph: {
    title: "DevMate – AI Code Reviewer",
    description,
    url: "/",
    siteName: "DevMate",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "DevMate reviewing code" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevMate – AI Code Reviewer",
    description,
    images: ["/og-image.png"],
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
