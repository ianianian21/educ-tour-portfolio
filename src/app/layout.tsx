import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Educational Trip Portfolio — Ian Peteros",
  description: "A visual journal of Ian Peteros's one-day educational trip.",
  applicationName: "Ian Peteros — Educational Trip Portfolio"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full overflow-hidden antialiased">{children}</body>
    </html>
  );
}
