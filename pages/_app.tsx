import { useEffect } from "react";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "../styles/globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  useEffect(() => {
    const trackPath = (url: string) => {
      if (typeof window !== "undefined" && window.location.search.includes("preview_embed=1")) {
        return;
      }
      const cleanPath = (url || window.location.pathname || "/").split("?")[0];
      if (
        cleanPath.startsWith("/hackertrac") ||
        cleanPath.startsWith("/api") ||
        cleanPath.startsWith("/_next") ||
        cleanPath.includes(".")
      ) {
        return;
      }

      const payload = JSON.stringify({ path: cleanPath });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/analytics/track", blob);
      } else {
        fetch("/api/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    };

    trackPath(router.asPath);
    const onRouteChange = (url: string) => trackPath(url);
    router.events.on("routeChangeComplete", onRouteChange);
    return () => {
      router.events.off("routeChangeComplete", onRouteChange);
    };
  }, [router.events, router.asPath]);

  return (
    <div
      className={`${plusJakartaSans.variable} ${inter.variable} font-body text-ink min-h-screen relative`}
    >
      <Component {...pageProps} />
    </div>
  );
}
