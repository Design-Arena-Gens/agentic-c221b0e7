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
  metadataBase: new URL("https://agentic-c221b0e7.vercel.app"),
  title: "Gemini Agentic Studio",
  description:
    "Adaptive Gemini Live voice assistant with agentic design lab and MCP integrations.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Gemini Agentic Studio",
    description:
      "Adaptive Gemini Live voice assistant with agentic design and extensible mode builder.",
    url: "https://agentic-c221b0e7.vercel.app",
    siteName: "Gemini Agentic Studio",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Gemini Agentic Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gemini Agentic Studio",
    description:
      "Adaptive Gemini Live voice assistant with agentic design and extensible mode builder.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-base text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
