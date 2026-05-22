import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CravingBuilder",
  description: "Drag, customize, and pay with M-Pesa."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
