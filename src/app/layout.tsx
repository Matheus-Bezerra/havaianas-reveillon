import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Manrope } from "next/font/google";
import { Footer } from "@/components/footer/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { NAV, SITE } from "@/data/site";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import "lenis/dist/lenis.css";
import "./globals.css";

const bagel = Bagel_Fat_One({
  variable: "--font-bagel",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.shortName}` },
  description: SITE.description,
  authors: [{ name: SITE.author }],
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: SITE.name,
    description: SITE.description,
  },
};

export const viewport: Viewport = {
  themeColor: THEMES.night.bg,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${bagel.variable} ${manrope.variable}`}
      style={themeStyle(THEMES.night)}
    >
      <body>
        <a
          href="#conteudo"
          className="fixed top-2 left-2 z-100 -translate-y-[200%] rounded-pill bg-fg px-5 py-3 text-sm font-semibold text-bg focus:translate-y-0"
        >
          {NAV.skip}
        </a>
        <SmoothScroll>
          <main id="conteudo" tabIndex={-1} className="relative outline-none">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
