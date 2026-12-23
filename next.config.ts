import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  serverExternalPackages: ["pg"],
  partialPrefetching: true,
  experimental: {
    // Envio de imagens e arquivos pelo painel (a Vercel aceita até ~4,5 MB por envio).
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Página do painel de gestão (public/gestao-ui): endereço dentro da área protegida do proxy.
  rewrites: async () => [{ source: "/gestao/painel", destination: "/gestao-ui/painel.html" }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
