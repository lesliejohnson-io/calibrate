import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { ExternalLink } from "@/components/ExternalLink";
import { ByIcon, CcIcon } from "@/components/LicenseIcons";
import { BrandMark } from "@/components/BrandLogo";
import { BrowseProvider } from "@/components/BrowseProvider";
import { NavDrawer } from "@/components/NavDrawer";
import "./globals.css";
import "./demo-shell.css";

/*
 * Fonts are self-hosted rather than pulled from `next/font/google`.
 *
 * `next/font/google` fetches each family from fonts.googleapis.com at build
 * time and has no retry: when that request fails, the build fails with
 * "An error occurred in `next/font`" and takes the whole deploy with it.
 * That is exactly what happened on the first deploy after this site changed
 * families, because the restored build cache held the previous ones. Shipping
 * the files removes the network from the build entirely.
 *
 * Each file is the `latin` subset of its family. Archivo and JetBrains Mono are
 * the variable fonts from Google Fonts, so one file covers every weight. IBM
 * Plex Sans is four static files from Fontsource (@fontsource/ibm-plex-sans
 * 5.3.1): 400, 400 italic, 500 and 600, the only weights the stylesheet asks
 * for. All three families are under the SIL Open Font License.
 *
 * The two sans faces have different jobs. Archivo is the display face. IBM
 * Plex Sans is everything else that is not mono: nav, cards, labels, the
 * mechanism strip, and the reading text. The `latin` subset carries
 * U+0000-00FF, which covers the accented characters in the patterns and the
 * source list; the geometric glyphs in the diagrams (U+25xx) are outside it
 * and render from the system fallback, as they already did.
 *
 * To add a Plex weight, add its file to the `src` list. To add glyph coverage,
 * add the matching `latin-ext` file with its own unicode-range.
 */

/* Display face: headings, card names, rail moment names. Also stands in for
   --font-condensed, which globals.css aliases to this variable. */
const display = localFont({
  src: "./fonts/Archivo-Variable-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  fallback: ["system-ui", "sans-serif"],
});
/* Text: reading text and interface alike. IBM Plex Sans, static files at the
   three weights the stylesheet uses (400 body, 500 and 600 headings and
   emphasis), plus the 400 italic so emphasis is a drawn italic rather than a
   slanted upright. Nothing asks for a weight below 400. */
const sans = localFont({
  src: [
    { path: "./fonts/IBMPlexSans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexSans-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/IBMPlexSans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexSans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  variable: "--font-sans",
  fallback: ["IBM Plex Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});
/* Data: labels, numbers, meta, verdicts. */
const mono = localFont({
  src: "./fonts/JetBrainsMono-Variable-latin.woff2",
  weight: "100 800",
  style: "normal",
  display: "swap",
  variable: "--font-mono",
  fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  title: { default: "Calibrate: A design standard for human–machine trust", template: "%s · Calibrate" },
  description:
    "Named, reusable design patterns for the trust layer between humans and autonomous machines.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        <BrowseProvider>
          <header className="site-header">
            <div className="wrap site-header-inner">
              <Link href="/" className="brand" aria-label="Calibrate — home">
                <BrandMark />
              </Link>
              <nav className="site-nav" aria-label="Main">
                <Link href="/" className="site-nav-link">
                  Patterns
                </Link>
                <Link href="/about" className="site-nav-link">
                  About
                </Link>
                <Link href="/changelog" className="site-nav-link site-nav-button">
                  Changelog
                </Link>
              </nav>
              {/* Below the breakpoint the nav above is hidden and this is the
                  only control in the header. */}
              <NavDrawer />
            </div>
          </header>
          <main>{children}</main>
        </BrowseProvider>
        <footer className="site-footer">
          <div className="wrap">
            <p className="footer-line">
              <span>
                ©&nbsp;2026{" "}
                <ExternalLink href="https://www.linkedin.com/in/lesliejohnson-ux">
                  Leslie Johnson
                </ExternalLink>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Shareable under{" "}
                <ExternalLink
                  href="https://creativecommons.org/licenses/by/4.0/"
                  rel="license noreferrer"
                >
                  <CcIcon />
                  <ByIcon />
                  CC BY 4.0
                </ExternalLink>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <a href="mailto:leslie@lesliejohnson.io">Contact</a>
              </span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
