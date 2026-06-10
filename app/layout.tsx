import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FengSpace AI — AI-Powered Feng Shui Analysis",
  description:
    "Upload a photo of any room and get an instant, AI-powered Feng Shui analysis. Discover strengths, weaknesses, and actionable recommendations to harmonize your space.",
  keywords: [
    "feng shui",
    "AI",
    "room analysis",
    "home harmony",
    "interior design",
    "feng shui consultant",
  ],
  openGraph: {
    title: "FengSpace AI — AI-Powered Feng Shui Analysis",
    description:
      "Upload a photo of any room and get an instant, AI-powered Feng Shui analysis.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
