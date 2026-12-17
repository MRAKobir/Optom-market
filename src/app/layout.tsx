import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import "./globals.css";

const display = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500"],
});

const body = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "hammasi — Kerakli hamma narsa bir joyda",
  description:
    "Toshkentdagi universal do'kon: elektronika, oshxona, hammom, uy-ro'zg'or, tozalash vositalari va asboblar bir tom ostida.",
};

export const viewport: Viewport = {
  themeColor: "#f5f5f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${display.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
