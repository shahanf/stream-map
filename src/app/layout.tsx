import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stream Map – EWA",
  description: "The Stream Impact: Coast to Coast",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
