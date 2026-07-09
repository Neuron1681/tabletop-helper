import { useMemo, useState } from "react";
import type { Item } from "./types";
import { PHASES, PHASE_SHORT, SECTIONS, isValidItem } from "./types";
import { useLocalStorage } from "./hooks";
import ItemCard from "./components/ItemCard";
import Settings from "./components/Settings";
import sampleData from "./data/sampleData.json";

const SAMPLE = sampleData as Item[];

export default function App() {
  // Persisted data + settings
  const [items, setItems] = useLocalStorage<Item[]>("bh:data", SAMPLE);
  const [dataUrl, setDataUrl] = useLocalStorage<string>("bh:dataUrl", "");
  const [favs, setFavs] = useLocalStorage<Record<string, boolean>>("bh:favs", {});
  // Game state
  const [used, setUsed] = useLocalStorage<Record<string, boolean>>("bh:used", {});
  const [cp, setCp] = useLocalStorage<number>("bh:cp", 0);
  const [round, setRound] = useLocalStorage<number>("bh:round", 1);
  // UI state
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<string>("");
  const [section, setSection] = useState<string>("");
  const [favOnly, setFavOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const isFav = (it: Item) => favs[it.id] ?? it.favorite ?? false;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (favOnly && !isFav(it)) return false;
      if (section && it.section !== section) return false;
      if (phase) {
        // Current Phase mode: show items for this phase plus always-relevant ones.
        const p = it.phase ?? "";
        const relevant =
          p === phase || (phase !== "Any Phase" && p === "Any Phase");
        if (!relevant) return false;
      }
      if (q) {
        const hay = [it.name, it.phase, it.tag, it.faction, it.detachment, it.notes]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, phase, section, favOnly, favs]);

  // Group results by phase, in game order; unphased items go last.
  const groups = useMemo(() => {
    const order: string[] = [...PHASES, "General"];
    const map = new Map<string, Item[]>();
    for (const it of filtered) {
      const key = it.phase && (PHASES as readonly string[]).includes(it.phase) ? it.phase : "General";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(it);
    }
    for (const list of map.values()) {
      list.sort((a, b) => Number(isFav(b)) - Number(isFav(a)));
    }
    return order.filter((k) => map.has(k)).map((k) => ({ phase: k, items: map.get(k)! }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, favs]);

  async function loadFromUrl(url: string) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching JSON`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("JSON must be an array of entries");
    const valid = data.filter(isValidItem);
    if (valid.length === 0) throw new Error("No valid entries found (need id, name, section)");
    setItems(valid);
    setDataUrl(url);
    setExpandedId(null);
  }

  function resetToSample() {
    setItems(SAMPLE);
    setDataUrl("");
    setExpandedId(null);
  }

  function resetGameState() {
    if (confirm("Reset game state? Clears used-this-phase flags, CP and battle round. Your data and favorites are kept.")) {
      setUsed({});
      setCp(0);
      setRound(1);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">⚔️ Battle Helper</div>
        <div className="trackers">
          <div className="tracker" aria-label="Command Points">
            <button className="tr-btn" onClick={() => setCp(Math.max(0, cp - 1))} aria-label="CP minus">−</button>
            <span className="tr-value">CP&nbsp;<b>{cp}</b></span>
            <button className="tr-btn" onClick={() => setCp(cp + 1)} aria-label="CP plus">+</button>
          </div>
          <div className="tracker" aria-label="Battle round">
            <button className="tr-btn" onClick={() => setRound(Math.max(1, round - 1))} aria-label="Round minus">−</button>
            <span className="tr-value">R&nbsp;<b>{round}</b>/5</span>
            <button className="tr-btn" onClick={() => setRound(Math.min(5, round + 1))} aria-label="Round plus">+</button>
          </div>
          <button className="icon-btn" onClick={resetGameState} title="Reset game state" aria-label="Reset game state">↺</button>
          <button className="icon-btn" onClick={() => setShowSettings(true)} title="Settings" aria-label="Settings">⚙</button>
        </div>
      </header>

      {showSettings ? (
        <Settings
          dataUrl={dataUrl}
          itemCount={items.length}
          onLoadUrl={loadFromUrl}
          onResetToSample={resetToSample}
          onClose={() => setShowSettings(false)}
        />
      ) : (
        <>
          <div className="sticky-controls">
            <div className="search-row">
              <input
                className="search"
                type="search"
                placeholder="Search rules, stratagems, notes…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                className={`fav-filter ${favOnly ? "on" : ""}`}
                onClick={() => setFavOnly(!favOnly)}
                aria-pressed={favOnly}
                title="Favorites only"
              >
                ★
              </button>
            </div>

            <div className="chip-row" role="tablist" aria-label="Phase filter">
              {PHASES.map((p) => (
                <button
                  key={p}
                  className={`phase-chip ${phase === p ? "on" : ""}`}
                  onClick={() => setPhase(phase === p ? "" : p)}
                >
                  {PHASE_SHORT[p]}
                </button>
              ))}
            </div>

            <div className="chip-row chip-row-sections" aria-label="Section filter">
              <button className={`sec-chip ${section === "" ? "on" : ""}`} onClick={() => setSection("")}>
                All
              </button>
              {SECTIONS.map((s) => (
                <button
                  key={s}
                  className={`sec-chip ${section === s ? "on" : ""}`}
                  onClick={() => setSection(section === s ? "" : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <main className="list">
            {phase && (
              <div className="phase-mode-banner">
                Showing <b>{phase}</b> + Any Phase items
                <button className="link-btn" onClick={() => setPhase("")}>show all</button>
              </div>
            )}
            {groups.length === 0 && <p className="empty">No entries match. Try clearing filters.</p>}
            {groups.map((g) => (
              <section key={g.phase} className="phase-group">
                <h2 className="group-head">{g.phase}</h2>
                {g.items.map((it) => (
                  <ItemCard
                    key={it.id}
                    item={it}
                    fav={isFav(it)}
                    used={!!used[it.id]}
                    expanded={expandedId === it.id}
                    onToggleFav={() => setFavs({ ...favs, [it.id]: !isFav(it) })}
                    onToggleUsed={() => setUsed({ ...used, [it.id]: !used[it.id] })}
                    onToggleExpand={() => setExpandedId(expandedId === it.id ? null : it.id)}
                  />
                ))}
              </section>
            ))}
            <footer className="foot">
              Personal reference only. Placeholder data — add your own notes in Settings.
            </footer>
          </main>
        </>
      )}
    </div>
  );
}
