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
  // Add this line right here at the top!
  metadataBase: new URL("https://spending-touring-ali-cpu.trycloudflare.com"),
  
  title: "StudyBuddy",
  description: "A Specialised Note Taking App with Calendar and hot spots",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "StudyBuddy",
    description: "A Specialised Note Taking App with Calendar and hot spots",
    url: "/", // You can change this to "/" since metadataBase handles the domain now
    siteName: "StudyBuddy",
    images: [
      {
        url: "/preview.png",
        width: 1200,
        height: 630,
        alt: "StudyBuddy Preview",
      },
    ],
    locale: "en_US",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}