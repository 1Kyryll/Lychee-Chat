import type { Metadata } from "next";
import { Lora, Figtree } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "./react-query-client";

const lora = Lora({ subsets: ["latin"], weight: ["400", "700"] });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Lychee Chat",
  description: "A chat application.",
};

export default function RootLayout({  children }: Readonly<{children: React.ReactNode; }>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${lora.className} ${figtree.className}`}
    >
      <body className="min-h-full flex flex-col overflow-hidden">
        <ReactQueryProvider>
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}

