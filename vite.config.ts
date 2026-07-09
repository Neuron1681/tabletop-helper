import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: {
    // Always serve fresh files in dev; never let the browser cache dev assets.
    headers: {
      "Cache-Control": "no-store",
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Register the service worker in production builds only.
      injectRegister: "auto",
      devOptions: {
        // Never enable the service worker during `npm run dev`.
        enabled: false,
      },
      includeAssets: ["icons/apple-touch-icon.png"],
      manifest: {
        name: "Battle Helper",
        short_name: "BattleHelper",
        description: "Personal Warhammer 40k table reference",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        background_color: "#0f1115",
        theme_color: "#0f1115",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        // Cache the app shell only. Remote rule images are intentionally
        // NOT cached (NetworkOnly is the default for non-precached URLs).
        globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"],
        // Reference images are not precached (small installs) but are cached
        // on first view so previously seen images work offline at the table.
        globIgnores: ["images/**"],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/images/"),
            handler: "CacheFirst",
            options: {
              cacheName: "bh-reference-images",
              expiration: { maxEntries: 300 },
            },
          },
        ],
        navigateFallback: "/index.html",
        // Take over immediately on update so deploys don't serve stale shells.
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ]
});
