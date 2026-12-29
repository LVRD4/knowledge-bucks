import type { MetadataRoute } from "next";

/** What a phone needs to put the game on its home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/play",
    name: "Knowledge Bucks",
    short_name: "Knowledge Bucks",
    description: "Earn, save, spend and invest in your own island town.",
    start_url: "/play",
    scope: "/play",
    display: "standalone",
    background_color: "#36b7cc",
    theme_color: "#36b7cc",
    categories: ["education", "games", "kids"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
