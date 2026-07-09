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

  async function load(target: string) {
    if (!target.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      await onLoadUrl(target.trim());
      setMsg({ ok: true, text: "Data loaded and saved. Custom reminders and setup were kept." });
    } catch (e) {
      // On failure the previous working data is kept untouched.
      setMsg({
        ok: false,
        text: `${e instanceof Error ? e.message : "Failed to load data."} — keeping previous data.`,
      });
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
          Paste a URL to a JSON file with your personal reference data. It replaces the
          bundled catalog (your custom reminders and setup are kept) and the URL is saved
          on this device.
        </p>
        <input
          className="url-input"
          type="url"
          inputMode="url"
          placeholder="https://…/my-army.json"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button className="primary-btn" onClick={() => load(url)} disabled={busy || !url.trim()}>
          {busy ? "Loading…" : "Load data from URL"}
        </button>
        {dataUrl && (
          <button
            className="primary-btn"
            style={{ marginTop: 8 }}
            onClick={() => load(dataUrl)}
            disabled={busy}
          >
            {busy ? "Loading…" : "Reload remote JSON now"}
          </button>
        )}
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
            if (confirm("Switch back to the bundled sample data? Custom reminders and setup are kept.")) {
              onResetToSample();
              setUrl("");
              setMsg({ ok: true, text: "Using bundled sample data." });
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
