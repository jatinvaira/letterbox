"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // WhisperReader owns wheel/touch gestures on /demo and /l/[slug]
  const isReaderRoute =
    pathname === "/demo" || pathname.startsWith("/l/");

  useEffect(() => {
    if (isReaderRoute) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      smoothWheel: true,
    });

    return () => {
      lenis.destroy();
    };
  }, [isReaderRoute, pathname]);

  return <>{children}</>;
}
