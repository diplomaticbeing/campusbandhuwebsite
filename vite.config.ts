// @lovable.dev/vite-tanstack-config bundles TanStack Start, React, Tailwind, and env plugins — do not add duplicates.
// `cloudflare: false` + Nitro: production build outputs `.vercel/output` for Node/Vercel deploys.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { nitro } from "nitro/vite";

export default defineConfig({
  cloudflare: false,
  tanstackStart: {
    client: {
      entry: "main.tsx",
    },
  },
  plugins: [nitro()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@clerk")) return "vendor-clerk";
          if (id.includes("@supabase")) return "vendor-supabase";
          if (id.includes("@tanstack")) return "vendor-tanstack";
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("recharts")) return "vendor-charts";
          if (id.includes("@radix-ui")) return "vendor-radix";
          return "vendor-misc";
        },
      },
    },
  },
});
