import { useState } from "react";

/**
 * Reference image for a card, loaded only when rendered (when the card is
 * expanded). Works with local bundled paths ("/images/…") and remote URLs.
 * Shows loading/broken states; tap the image to view fullscreen.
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
      {/* No loading="lazy" here: this component only mounts when the card is
          expanded (which already defers the fetch), and a lazy image with
          display:none never intersects the viewport, so it would never load. */}
      <img
        src={src}
        alt={alt}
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
