import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
  variable: "--font-open-sans",
});

export const metadata: Metadata = {
  title: "KNHS Oefenen — Design concept",
  description: "Een nieuwe manier om je voor te bereiden op de wedstrijd.",
  icons: {
    icon: "/knhs-icon.png",
    apple: "/knhs-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className={openSans.variable} style={{ fontFamily: "var(--font-open-sans)" }}>
      <body style={{ background: "#ffffff", margin: 0 }}>{children}</body>
    </html>
  );
}
