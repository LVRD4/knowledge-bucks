import type { Metadata } from "next";
import "./globals.css";
import { AppFrame } from "@/components/kb/app-frame";

export const metadata: Metadata = {
  title: {
    default: "Knowledge Bucks",
    template: "%s | Knowledge Bucks",
  },
  description: "Learn real-world money skills and earn rewards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
