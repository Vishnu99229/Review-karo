import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { appCopy } from "@/lib/constants/copy";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: appCopy.productName,
  description: appCopy.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.className, "min-h-screen")}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
