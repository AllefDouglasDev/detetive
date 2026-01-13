import type { Metadata, Viewport } from "next";
import { Tangerine, Inter } from "next/font/google";
import "./globals.css";

const tangerine = Tangerine({
  variable: "--font-tangerine",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Detetive - Clue",
  description: "App para jogar Clue/Detetive com amigos",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${tangerine.variable} ${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
