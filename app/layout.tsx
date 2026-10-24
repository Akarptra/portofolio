import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Raka Putra Pratidina — Machine Learning & AI Systems",
  description: "Explore Raka Putra Pratidina's machine learning applications, NLP research at BRIN, AI agents, and cloud infrastructure projects.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/images/logo-r.jpg", type: "image/jpeg" }
    ],
    shortcut: "/favicon.svg",
    apple: "/images/logo-r.jpg",
  },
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
