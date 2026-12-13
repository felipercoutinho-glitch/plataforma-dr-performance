import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dr. Performance Mentoring",
    short_name: "Dr. Performance",
    description: "Aulas, encontros e comunidade da mentoria Dr. Performance.",
    start_url: "/app",
    display: "standalone",
    background_color: "#f6f7f9",
    theme_color: "#12324f",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
