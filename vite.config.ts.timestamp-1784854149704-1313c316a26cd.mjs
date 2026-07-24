// vite.config.ts
import { defineConfig } from "file:///sessions/modest-blissful-galileo/mnt/tabletop-helper/node_modules/vite/dist/node/index.js";
import react from "file:///sessions/modest-blissful-galileo/mnt/tabletop-helper/node_modules/@vitejs/plugin-react/dist/index.js";
import { VitePWA } from "file:///sessions/modest-blissful-galileo/mnt/tabletop-helper/node_modules/vite-plugin-pwa/dist/index.js";
var vite_config_default = defineConfig({
  server: {
    // Always serve fresh files in dev; never let the browser cache dev assets.
    headers: {
      "Cache-Control": "no-store"
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Register the service worker in production builds only.
      injectRegister: "auto",
      devOptions: {
        // Never enable the service worker during `npm run dev`.
        enabled: false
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
              expiration: { maxEntries: 300 }
            }
          }
        ],
        navigateFallback: "/index.html",
        // Take over immediately on update so deploys don't serve stale shells.
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ]
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2Vzc2lvbnMvbW9kZXN0LWJsaXNzZnVsLWdhbGlsZW8vbW50L3RhYmxldG9wLWhlbHBlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3Nlc3Npb25zL21vZGVzdC1ibGlzc2Z1bC1nYWxpbGVvL21udC90YWJsZXRvcC1oZWxwZXIvdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3Nlc3Npb25zL21vZGVzdC1ibGlzc2Z1bC1nYWxpbGVvL21udC90YWJsZXRvcC1oZWxwZXIvdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdFwiO1xuaW1wb3J0IHsgVml0ZVBXQSB9IGZyb20gXCJ2aXRlLXBsdWdpbi1wd2FcIjtcblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgc2VydmVyOiB7XG4gICAgLy8gQWx3YXlzIHNlcnZlIGZyZXNoIGZpbGVzIGluIGRldjsgbmV2ZXIgbGV0IHRoZSBicm93c2VyIGNhY2hlIGRldiBhc3NldHMuXG4gICAgaGVhZGVyczoge1xuICAgICAgXCJDYWNoZS1Db250cm9sXCI6IFwibm8tc3RvcmVcIixcbiAgICB9LFxuICB9LFxuICBwbHVnaW5zOiBbXG4gICAgcmVhY3QoKSxcbiAgICBWaXRlUFdBKHtcbiAgICAgIHJlZ2lzdGVyVHlwZTogXCJhdXRvVXBkYXRlXCIsXG4gICAgICAvLyBSZWdpc3RlciB0aGUgc2VydmljZSB3b3JrZXIgaW4gcHJvZHVjdGlvbiBidWlsZHMgb25seS5cbiAgICAgIGluamVjdFJlZ2lzdGVyOiBcImF1dG9cIixcbiAgICAgIGRldk9wdGlvbnM6IHtcbiAgICAgICAgLy8gTmV2ZXIgZW5hYmxlIHRoZSBzZXJ2aWNlIHdvcmtlciBkdXJpbmcgYG5wbSBydW4gZGV2YC5cbiAgICAgICAgZW5hYmxlZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAgaW5jbHVkZUFzc2V0czogW1wiaWNvbnMvYXBwbGUtdG91Y2gtaWNvbi5wbmdcIl0sXG4gICAgICBtYW5pZmVzdDoge1xuICAgICAgICBuYW1lOiBcIkJhdHRsZSBIZWxwZXJcIixcbiAgICAgICAgc2hvcnRfbmFtZTogXCJCYXR0bGVIZWxwZXJcIixcbiAgICAgICAgZGVzY3JpcHRpb246IFwiUGVyc29uYWwgV2FyaGFtbWVyIDQwayB0YWJsZSByZWZlcmVuY2VcIixcbiAgICAgICAgZGlzcGxheTogXCJzdGFuZGFsb25lXCIsXG4gICAgICAgIG9yaWVudGF0aW9uOiBcInBvcnRyYWl0XCIsXG4gICAgICAgIHN0YXJ0X3VybDogXCIvXCIsXG4gICAgICAgIGJhY2tncm91bmRfY29sb3I6IFwiIzBmMTExNVwiLFxuICAgICAgICB0aGVtZV9jb2xvcjogXCIjMGYxMTE1XCIsXG4gICAgICAgIGljb25zOiBbXG4gICAgICAgICAgeyBzcmM6IFwiaWNvbnMvaWNvbi0xOTIucG5nXCIsIHNpemVzOiBcIjE5MngxOTJcIiwgdHlwZTogXCJpbWFnZS9wbmdcIiwgcHVycG9zZTogXCJhbnlcIiB9LFxuICAgICAgICAgIHsgc3JjOiBcImljb25zL2ljb24tNTEyLnBuZ1wiLCBzaXplczogXCI1MTJ4NTEyXCIsIHR5cGU6IFwiaW1hZ2UvcG5nXCIsIHB1cnBvc2U6IFwiYW55XCIgfSxcbiAgICAgICAgICB7IHNyYzogXCJpY29ucy9pY29uLTUxMi1tYXNrYWJsZS5wbmdcIiwgc2l6ZXM6IFwiNTEyeDUxMlwiLCB0eXBlOiBcImltYWdlL3BuZ1wiLCBwdXJwb3NlOiBcIm1hc2thYmxlXCIgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAgd29ya2JveDoge1xuICAgICAgICAvLyBDYWNoZSB0aGUgYXBwIHNoZWxsIG9ubHkuIFJlbW90ZSBydWxlIGltYWdlcyBhcmUgaW50ZW50aW9uYWxseVxuICAgICAgICAvLyBOT1QgY2FjaGVkIChOZXR3b3JrT25seSBpcyB0aGUgZGVmYXVsdCBmb3Igbm9uLXByZWNhY2hlZCBVUkxzKS5cbiAgICAgICAgZ2xvYlBhdHRlcm5zOiBbXCIqKi8qLntqcyxjc3MsaHRtbCxwbmcsc3ZnLHdlYm1hbmlmZXN0fVwiXSxcbiAgICAgICAgLy8gUmVmZXJlbmNlIGltYWdlcyBhcmUgbm90IHByZWNhY2hlZCAoc21hbGwgaW5zdGFsbHMpIGJ1dCBhcmUgY2FjaGVkXG4gICAgICAgIC8vIG9uIGZpcnN0IHZpZXcgc28gcHJldmlvdXNseSBzZWVuIGltYWdlcyB3b3JrIG9mZmxpbmUgYXQgdGhlIHRhYmxlLlxuICAgICAgICBnbG9iSWdub3JlczogW1wiaW1hZ2VzLyoqXCJdLFxuICAgICAgICBydW50aW1lQ2FjaGluZzogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHVybFBhdHRlcm46ICh7IHVybCwgc2FtZU9yaWdpbiB9KSA9PiBzYW1lT3JpZ2luICYmIHVybC5wYXRobmFtZS5zdGFydHNXaXRoKFwiL2ltYWdlcy9cIiksXG4gICAgICAgICAgICBoYW5kbGVyOiBcIkNhY2hlRmlyc3RcIixcbiAgICAgICAgICAgIG9wdGlvbnM6IHtcbiAgICAgICAgICAgICAgY2FjaGVOYW1lOiBcImJoLXJlZmVyZW5jZS1pbWFnZXNcIixcbiAgICAgICAgICAgICAgZXhwaXJhdGlvbjogeyBtYXhFbnRyaWVzOiAzMDAgfSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbmF2aWdhdGVGYWxsYmFjazogXCIvaW5kZXguaHRtbFwiLFxuICAgICAgICAvLyBUYWtlIG92ZXIgaW1tZWRpYXRlbHkgb24gdXBkYXRlIHNvIGRlcGxveXMgZG9uJ3Qgc2VydmUgc3RhbGUgc2hlbGxzLlxuICAgICAgICBjbGllbnRzQ2xhaW06IHRydWUsXG4gICAgICAgIHNraXBXYWl0aW5nOiB0cnVlXG4gICAgICB9XG4gICAgfSlcbiAgXVxufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQWlWLFNBQVMsb0JBQW9CO0FBQzlXLE9BQU8sV0FBVztBQUNsQixTQUFTLGVBQWU7QUFFeEIsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsUUFBUTtBQUFBO0FBQUEsSUFFTixTQUFTO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE1BQU07QUFBQSxJQUNOLFFBQVE7QUFBQSxNQUNOLGNBQWM7QUFBQTtBQUFBLE1BRWQsZ0JBQWdCO0FBQUEsTUFDaEIsWUFBWTtBQUFBO0FBQUEsUUFFVixTQUFTO0FBQUEsTUFDWDtBQUFBLE1BQ0EsZUFBZSxDQUFDLDRCQUE0QjtBQUFBLE1BQzVDLFVBQVU7QUFBQSxRQUNSLE1BQU07QUFBQSxRQUNOLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLFNBQVM7QUFBQSxRQUNULGFBQWE7QUFBQSxRQUNiLFdBQVc7QUFBQSxRQUNYLGtCQUFrQjtBQUFBLFFBQ2xCLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxVQUNMLEVBQUUsS0FBSyxzQkFBc0IsT0FBTyxXQUFXLE1BQU0sYUFBYSxTQUFTLE1BQU07QUFBQSxVQUNqRixFQUFFLEtBQUssc0JBQXNCLE9BQU8sV0FBVyxNQUFNLGFBQWEsU0FBUyxNQUFNO0FBQUEsVUFDakYsRUFBRSxLQUFLLCtCQUErQixPQUFPLFdBQVcsTUFBTSxhQUFhLFNBQVMsV0FBVztBQUFBLFFBQ2pHO0FBQUEsTUFDRjtBQUFBLE1BQ0EsU0FBUztBQUFBO0FBQUE7QUFBQSxRQUdQLGNBQWMsQ0FBQyx3Q0FBd0M7QUFBQTtBQUFBO0FBQUEsUUFHdkQsYUFBYSxDQUFDLFdBQVc7QUFBQSxRQUN6QixnQkFBZ0I7QUFBQSxVQUNkO0FBQUEsWUFDRSxZQUFZLENBQUMsRUFBRSxLQUFLLFdBQVcsTUFBTSxjQUFjLElBQUksU0FBUyxXQUFXLFVBQVU7QUFBQSxZQUNyRixTQUFTO0FBQUEsWUFDVCxTQUFTO0FBQUEsY0FDUCxXQUFXO0FBQUEsY0FDWCxZQUFZLEVBQUUsWUFBWSxJQUFJO0FBQUEsWUFDaEM7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0Esa0JBQWtCO0FBQUE7QUFBQSxRQUVsQixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsTUFDZjtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
