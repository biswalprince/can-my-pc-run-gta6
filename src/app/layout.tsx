import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Can My PC Run It? — Game Performance Projections",
  description:
    "Explore transparent PC performance projections for GTA 6, Red Dead Redemption 2, and Cyberpunk 2077, based on published benchmark evidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
