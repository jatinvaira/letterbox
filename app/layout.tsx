import type { Metadata, Viewport } from "next";
import { Inter, Cinzel_Decorative, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cinzel = Cinzel_Decorative({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Whisper",
  description: "A private story revealed line by line.",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#09090b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full">
      <body
        className={`${inter.variable} ${cinzel.variable} ${cormorant.variable} font-sans bg-[#09090b] text-[#fafafa] antialiased min-h-screen min-h-[100dvh] flex flex-col justify-center items-center selection:bg-white/20 selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
