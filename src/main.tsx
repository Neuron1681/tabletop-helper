import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

// In dev, actively remove any service worker + caches left over from a
// previous production build/preview on this origin, so dev always serves
// fresh files. The production SW is registered automatically by the PWA
// plugin in built output only.
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    for (const reg of regs) reg.unregister();
  });
  if ("caches" in window) {
    caches.keys().then((keys) => {
      for (const key of keys) caches.delete(key);
    });
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
