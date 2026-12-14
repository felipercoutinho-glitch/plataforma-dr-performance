import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Doutor Performance Mentoring",
    short_name: "Dr. Performance",
    description: "Aulas, encontros e comunidade da mentoria Dr. Performance.",
    start_url: "/app",
    display: "standalone",
    background_color: "#070707",
    theme_color: "#070707",
    lang: "pt-BR",
    icons: [
      { src: "/icons/dp-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/dp-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/dp-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
