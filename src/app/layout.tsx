import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Correct import for next/font
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hallenzeiten Verwalten",
  description: "Verwaltung von Hallenzeiten und Buchungen",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-screen bg-background antialiased selection:bg-primary/20")}>
        <div className="relative flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
