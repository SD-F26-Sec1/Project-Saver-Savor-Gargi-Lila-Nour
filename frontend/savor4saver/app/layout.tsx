import type { Metadata } from "next";
import { Katibeh, Hanken_Grotesk } from "next/font/google";
import Navbar from "./(auth)/components/Navbar";

import "./globals.css";

const katibeh = Katibeh({
  subsets: ["latin"],
  weight: "400", //Katibeh is not a variable font, so weight is required
  variable: "--font-katibeh",
});

const hanken = Hanken_Grotesk({ //no weight bc we use multiple boldnesses for this font
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
});


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${katibeh.variable} ${hanken.variable}`}>
      <body className="font-sans">
        <Navbar/>
        {children}
      </body>
    </html>
  );
}


export const metadata: Metadata = {
  title: "savor&saver",
  description: "Current temporary homepage",
};