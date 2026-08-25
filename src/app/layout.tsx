import type { Metadata } from "next";
import { Big_Shoulders, Inter, JetBrains_Mono } from "next/font/google";
import Header from "@/components/header";
import Footer from "@/components/footer";
import WhatsAppButton from "@/components/whatsapp-button";
import "./globals.css";

// Display: condensed industrial (Big Shoulders — Google's consolidation of
// Big Shoulders Display; variable font, so no fixed weight list).
// Body: Inter. Numbers/prices/specs: JetBrains Mono for a spec-sheet feel.
const display = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-big-shoulders",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "Bhaiya Material — Construction Materials Supplier in Kadru, Ranchi",
  description: "Get transparent prices on Cement, Sand, Stone Boulders, Chips, and Bricks with prompt site delivery in Ranchi. Order via WhatsApp.",
  keywords: ["construction materials Ranchi", "cement price Ranchi", "sand delivery Ranchi", "bhaiya material Kadru"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${display.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Header />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
