import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "DocuHunt - Find Any Document",
  description: "Search across Internet Archive, Open Library, Google Books, and more to find textbooks, novels, academic papers, and documents.",
  keywords: ["document search", "textbook finder", "ebook search", "Internet Archive", "Open Library", "free books"],
  authors: [{ name: "DocuHunt" }],
  openGraph: {
    title: "DocuHunt - Find Any Document",
    description: "Search across multiple sources to find textbooks, novels, and documents",
    type: "website",
  },
};

import { DownloadProvider } from "./context/DownloadContext";
import DownloadManager from "./components/DownloadManager";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <DownloadProvider>
          {children}
          <DownloadManager />
        </DownloadProvider>
      </body>
    </html>
  );
}
