import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Archivo_Black, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const display = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Space_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Y2K Wave: Accessories from another era",
  description: "Y2K watches and metallic accessories.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <div className="ticker" aria-label="Announcements">
          <span>Y2K IS BACK ★ NEW COLLECTION AVAILABLE</span>
        </div>
        <Suspense fallback={null}>
          <Nav />
        </Suspense>
        <main>{children}</main>
        <footer className="site-footer" id="contact">
          <div className="wrap">Y2K Wave · hello@example.com · Instagram @y2kwave</div>
        </footer>
      </body>
    </html>
  );
}
