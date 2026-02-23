import type { Metadata } from "next";
import { Manrope } from "next/font/google";

import { Header } from "@/components/layout/header";

import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Vapt Market MVP",
  description: "Marketplace MVP estilo Mercado Livre",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${manrope.variable} font-sans antialiased`}>
        <Header />
        <main className="py-6">{children}</main>
      </body>
    </html>
  );
}

