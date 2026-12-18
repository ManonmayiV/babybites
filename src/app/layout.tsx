import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SoundProvider from "./components/SoundProvider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BabyBites: baby-friendly food stops on your road trip",
  description:
    "Plan a road trip with a baby or toddler. Find stops along your route filtered by your child's age and food allergies, with high chairs, changing tables and warming stations.",
};

export const viewport: Viewport = { themeColor: "#fffaf3" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col"><SoundProvider>{children}</SoundProvider></body>
    </html>
  );
}
