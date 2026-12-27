import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "365-Day Ipon Challenge",
  description: "A simple, joyful way to build your savings habit, one number at a time.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
