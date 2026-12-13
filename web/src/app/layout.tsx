import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Verity — Trust, backed by evidence",
    template: "%s | Verity",
  },
  description:
    "Composable trust infrastructure for credentials, attestations, and independent verification.",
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
