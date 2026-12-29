import type { Metadata, Viewport } from "next";
import { Fredoka } from "next/font/google";
import "@/packages/game/styles.css";

// Served from our own site, so playing makes no calls to anyone else.
const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fredoka",
});

export const metadata: Metadata = {
  title: "Knowledge Bucks",
  description:
    "A 3D island town where children aged 10 to 12 earn, save, spend and invest, and learn how money works.",
  appleWebApp: {
    capable: true,
    title: "Knowledge Bucks",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Draw behind the notch and home bar. styles.css keeps the buttons clear of them.
  viewportFit: "cover",
  themeColor: "#36b7cc",
};

export default function GameLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fredoka.variable}>
      <body>{children}</body>
    </html>
  );
}
