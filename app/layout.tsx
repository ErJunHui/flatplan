import type { Metadata } from "next";
import { IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Flatplan — HDB Resale Planner",
  description:
    "A planning tool for first-timer couples buying an HDB resale flat in Singapore: financing, grants, town ranking from live data.gov.sg transactions, shortlist and buying process.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Font variable classes must sit on <html>: Tailwind's @theme emits
  // --font-sans on :root, and var() substitution happens there.
  return (
    <html lang="en" className={`${ibmPlexSans.variable} ${instrumentSerif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
