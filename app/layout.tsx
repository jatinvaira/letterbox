import type { Metadata, Viewport } from "next";
import { Inter, Cinzel_Decorative, Cormorant_Garamond } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { DatabaseStatusGuard } from "@/components/DatabaseStatusGuard";
import { LenisProvider } from "@/components/LenisProvider";
import "lenis/dist/lenis.css";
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
  title: {
    default: "Whisper — Intimate Scroll-Reveal Letters",
    template: "%s | Whisper",
  },
  description:
    "Write private, atmospheric scroll-reveal letters and share them via secret or open links. Free forever.",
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
        className={`${inter.variable} ${cinzel.variable} ${cormorant.variable} font-sans bg-[#09090b] text-[#fafafa] antialiased min-h-screen min-h-[100dvh] selection:bg-white/20 selection:text-white`}
      >
        <AuthProvider>
          <DatabaseStatusGuard />
          <LenisProvider>{children}</LenisProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
