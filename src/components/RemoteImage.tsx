import { useState } from "react";

/**
 * Loads a remote rule image only when rendered (i.e. when a card is expanded).
 * Shows an explicit loading state and a broken-image fallback.
 * Tap the image to view it fullscreen. Images are never bundled or precached.
 */
export default function RemoteImage({ src, alt }: { src: string; alt: string }) {
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [fullscreen, setFullscreen] = useState(false);

  if (!src) return null;

  return (
    <div className="img-wrap">
      {status === "loading" && <div className="img-state">Loading image…</div>}
      {status === "error" && (
        <div className="img-state img-error">
          Image failed to load
          <span className="img-url">{src}</span>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ display: status === "ok" ? "block" : "none" }}
        onLoad={() => setStatus("ok")}
        onError={() => setStatus("error")}
        onClick={() => setFullscreen(true)}
      />
      {status === "ok" && <div className="img-hint">Tap image to enlarge</div>}
      {fullscreen && (
        <div
          className="lightbox"
          onClick={() => setFullscreen(false)}
          role="button"
          aria-label="Close fullscreen image"
        >
          <img src={src} alt={alt} />
          <span className="lightbox-close">✕ tap anywhere to close</span>
        </div>
      )}
    </div>
  );
}
