import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { Head } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";
import "./global.css";
import Script from "next/script";
import localFont from "next/font/local";
import { BACKGROUND, BRAND_CSS, NEXTRA_COLOR } from "../brand";
import { Logo } from "../components/logo";

const funnelDisplay = localFont({
  src: "../fonts/funnel-display-latin-wght-normal.woff2",
  weight: "300 800",
  variable: "--font-funnel-display",
});

const funnelSans = localFont({
  src: [
    { path: "../fonts/funnel-sans-latin-wght-normal.woff2", style: "normal" },
    { path: "../fonts/funnel-sans-latin-wght-italic.woff2", style: "italic" },
  ],
  weight: "300 800",
  variable: "--font-funnel-sans",
});

const splineMono = localFont({
  src: "../fonts/spline-sans-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-spline-mono",
  adjustFontFallback: false,
});

const fonts = [funnelDisplay, funnelSans, splineMono]
  .map((font) => font.variable)
  .join(" ");

const GA_TRACKING_ID = "G-R9CFR6RFX1";

export const metadata = {
  metadataBase: new URL("https://ftaproject.dev"),
  title: {
    template: "%s – FTA",
    default: "FTA: Fast TypeScript Analyzer",
  },
  description:
    "FTA (Fast TypeScript Analyzer) is a super-fast TypeScript static analysis tool written in Rust. It captures static information about TypeScript code and generates easy-to-understand analytics that tell you about complexity and maintainability issues that you may want to address.",
  applicationName: "FTA",
  appleWebApp: {
    title: "FTA",
  },
  other: {
    "msapplication-TileColor": "#3bcebd",
  },
  openGraph: {
    type: "website",
    siteName: "FTA: Fast TypeScript Analyzer",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FTA: Complexity feedback at agent speed" }],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
};

export default async function RootLayout({ children }) {
  const navbar = (
    <Navbar
      logo={<Logo />}
      projectLink="https://github.com/sgb-io/fta"
    />
  );

  const pageMap = await getPageMap();

  return (
    <html lang="en" dir="ltr" className={fonts} suppressHydrationWarning>
      <Head color={NEXTRA_COLOR} backgroundColor={BACKGROUND}>
        <style dangerouslySetInnerHTML={{ __html: BRAND_CSS }} />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/docsearch.js@2/dist/cdn/docsearch.min.css"
          media="print"
        />
      </Head>
      <body>
        {/* Global Site Tag (gtag.js) - Google Analytics */}
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
        />
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_TRACKING_ID}', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
        <Layout
          navbar={navbar}
          footer={
            <Footer>
              <span>
                <a href="https://ftaproject.dev" target="_blank">
                  FTA Docs
                </a>
                , powered by Nextra. FTA is supported by{" "}
                <strong>
                  <a href="https://savingtool.co.uk">Saving Tool UK</a>
                </strong>{" "}
                - the UK&apos;s most comprehensive personal finance tool.
              </span>
            </Footer>
          }
          docsRepositoryBase="https://github.com/sgb-io/fta"
          pageMap={pageMap}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
