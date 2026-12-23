import type { Viewport } from "next";
import { Commissioner, Onest, Unbounded } from "next/font/google";
import "./globals.css";

// Flared headline face; covers Uzbek Latin and Russian equally well.
const display = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin", "cyrillic"],
  axes: ["FLAR", "VOLM"],
});

// The wordmark only.
const brand = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: "500",
});

const body = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

export const viewport: Viewport = {
  themeColor: "#0c1a4b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${display.variable} ${brand.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
