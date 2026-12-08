import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "facebook | The Wall",
  description:
    "2008-style Facebook Wall built with Next.js, React, and Supabase Realtime",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-white text-[#333333] antialiased">
        {children}
      </body>
    </html>
  );
}
