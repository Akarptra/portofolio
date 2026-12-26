import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

export const viewport: Viewport = { themeColor: "#f1f4fa" };

export const metadata: Metadata = {
  title: "Raka Putra Pratidina",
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
    <html lang="en" data-theme="light" className={`${archivo.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme and language before the first paint. The page is built in English, so it stays hidden until the Indonesian text is in, or for 3 seconds at most. */}
        <script dangerouslySetInnerHTML={{ __html: `try{const d=document.documentElement;if(localStorage.getItem("theme")==="dark")d.dataset.theme="dark";if(localStorage.getItem("language")==="id"){d.lang="id";d.dataset.translating="";setTimeout(()=>delete d.dataset.translating,3000)}}catch{}` }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
