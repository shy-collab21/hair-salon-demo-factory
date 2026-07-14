import type { Metadata } from "next";

import { siteData } from "./data/siteData";
import "./globals.css";

export const metadata: Metadata = {
  description: siteData.metadata.description,
  metadataBase: new URL("https://example.com"),
  openGraph: {
    description: siteData.metadata.description,
    images: [siteData.metadata.ogImage],
    title: siteData.metadata.title,
  },
  title: siteData.metadata.title,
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
