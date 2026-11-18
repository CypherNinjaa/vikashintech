import type { Metadata, Viewport } from "next";

import "./globals.css";

import { fontVariables } from "@/styles/fonts";
import { site } from "@/data/site";
import { Header } from "@/components/layout/header";
import { Backdrop } from "@/components/layout/backdrop";
import { SectionRail } from "@/components/layout/section-rail";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { CommandPalette } from "@/components/command/command-palette";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.meta.title,
  description: site.meta.description,
  keywords: [...site.meta.keywords],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: site.url,
    siteName: site.name,
    title: site.meta.title,
    description: site.meta.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.meta.title,
    description: site.meta.description,
    creator: `@${site.socials.x.username}`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
  ],
};

/**
 * `alternateName` carries the Vikash spelling so a search for either form
 * resolves here, and the vikash* handles never look like a mismatch.
 *
 * Note there is no `worksFor` — Bikash is a developer, not an employee of the
 * organisations whose projects he has built.
 */
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.alternateName,
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: site.role,
  address: {
    "@type": "PostalAddress",
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: site.location.countryCode,
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: site.education.institution,
  },
  sameAs: [
    site.socials.github.url,
    site.socials.linkedin.url,
    site.socials.x.url,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${fontVariables} min-h-dvh antialiased`}>
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-4 focus-visible:left-4 focus-visible:z-100 focus-visible:rounded focus-visible:border focus-visible:border-line focus-visible:bg-card focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-text"
          >
            Skip to content
          </a>

          {/* Textured margins + neon + floating art. Purely decorative. */}
          <Backdrop />

          <Header />
          <main id="main" className="relative">
            {children}
          </main>

          <SectionRail />
          <CommandPalette />
        </ThemeProvider>

        <script
          type="application/ld+json"
          // Static, author-controlled object — no user input reaches this.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </body>
    </html>
  );
}
