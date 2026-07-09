import { useState } from "react";

interface Props {
  dataUrl: string;
  itemCount: number;
  customCount: number;
  onLoadUrl: (url: string) => Promise<void>;
  onResetToSample: () => void;
  onDeleteAllCustom: () => void;
  onClose: () => void;
}

export default function Settings({
  dataUrl,
  itemCount,
  customCount,
  onLoadUrl,
  onResetToSample,
  onDeleteAllCustom,
  onClose,
}: Props) {
  const [url, setUrl] = useState(dataUrl);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function load() {
    if (!url.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      await onLoadUrl(url.trim());
      setMsg({ ok: true, text: "Data loaded and saved. Custom reminders were kept." });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Failed to load data." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="settings">
      <div className="settings-head">
        <h2>Settings</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close settings">✕</button>
      </div>

      <section>
        <h3>Remote data source</h3>
        <p className="hint">
          Paste a URL to a JSON file with your personal reference data. It will replace the
          current data (your custom reminders are kept) and the URL is saved on this device.
        </p>
        <input
          className="url-input"
          type="url"
          inputMode="url"
          placeholder="https://…/my-army.json"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button className="primary-btn" onClick={load} disabled={busy || !url.trim()}>
          {busy ? "Loading…" : "Load data from URL"}
        </button>
        {msg && <p className={msg.ok ? "msg-ok" : "msg-err"}>{msg.text}</p>}
      </section>

      <section>
        <h3>Reset</h3>
        <p className="hint">
          Currently loaded: {itemCount} entries plus {customCount} custom reminder{customCount === 1 ? "" : "s"}.
        </p>
        <button
          className="danger-btn"
          onClick={() => {
            if (confirm("Replace current data with the built-in sample data? Custom reminders are kept.")) {
              onResetToSample();
              setUrl("");
              setMsg({ ok: true, text: "Sample data restored." });
            }
          }}
        >
          Reset to sample data
        </button>
        {customCount > 0 && (
          <button
            className="danger-btn"
            style={{ marginTop: 8 }}
            onClick={() => {
              if (confirm(`Delete all ${customCount} custom reminder(s)? This cannot be undone.`)) {
                onDeleteAllCustom();
                setMsg({ ok: true, text: "All custom reminders deleted." });
              }
            }}
          >
            Delete all custom reminders
          </button>
        )}
      </section>

      <section>
        <h3>About</h3>
        <p className="hint">
          Battle Helper is a personal reference tool. It ships with placeholder data only —
          add your own notes and image URLs. No copyrighted rules text is bundled.
        </p>
      </section>
    </div>
  );
}
