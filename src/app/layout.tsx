import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

// Set by Vercel; without it Next.js falls back to localhost.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: productionHost ? new URL(`https://${productionHost}`) : undefined,
  title: { default: `${site.name} | ${site.slogan}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "sq_XK",
    siteName: site.name,
    title: site.name,
    description: site.description,
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The data attribute turns smooth scrolling off while changing pages.
    <html
      lang={site.language}
      data-scroll-behavior="smooth"
      className={instrumentSans.variable}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
