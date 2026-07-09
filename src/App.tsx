import { useEffect, useMemo, useState } from "react";
import type { EnhancementState, Item } from "./types";
import { PHASES, PHASE_SHORT, SECTIONS, isEnhancement, isValidItem, itemPhases } from "./types";
import { useLocalStorage } from "./hooks";
import ItemCard from "./components/ItemCard";
import Settings from "./components/Settings";
import SetupPanel from "./components/SetupPanel";
import CustomItemForm from "./components/CustomItemForm";
import sampleData from "./data/sampleData.json";

const SAMPLE = sampleData as Item[];

// Bump when sampleData.json changes so devices with old data in localStorage
// pick up the new entries automatically (unless a remote JSON URL is in use).
const SAMPLE_DATA_VERSION = 3;

// TEMP DEBUG: open the app with ?debug in the URL to log per-enhancement
// filter decisions to the console. Remove when no longer needed.
const DEBUG_FILTERS =
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug");

export default function App() {
  // Persisted data + settings
  const [items, setItems] = useLocalStorage<Item[]>("bh:data", SAMPLE);
  const [customItems, setCustomItems] = useLocalStorage<Item[]>("bh:custom", []);
  const [dataUrl, setDataUrl] = useLocalStorage<string>("bh:dataUrl", "");
  const [favs, setFavs] = useLocalStorage<Record<string, boolean>>("bh:favs", {});
  const [dets, setDets] = useLocalStorage<string[]>("bh:detachments", []);
  const [hideInactive, setHideInactive] = useLocalStorage<boolean>("bh:hideInactive", false);
  // Enhancement setup state (equipped / bearer / alive), stored separately by
  // item id so loading remote JSON never wipes these choices.
  const [enhState, setEnhState] = useLocalStorage<Record<string, EnhancementState>>("bh:enhState", {});
  const [sampleVersion, setSampleVersion] = useLocalStorage<number>("bh:sampleVersion", 0);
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
  const [showSetup, setShowSetup] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Item | null>(null);

  // Auto-refresh bundled sample data when it changes between builds. Favorites,
  // custom reminders and enhancement setup are keyed by id and are preserved.
  useEffect(() => {
    if (!dataUrl && sampleVersion !== SAMPLE_DATA_VERSION) {
      setItems(SAMPLE);
      setSampleVersion(SAMPLE_DATA_VERSION);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isFav = (it: Item) => favs[it.id] ?? it.favorite ?? false;

  // Base + custom items, with enhancement setup state merged in.
  // Enhancements default to NOT equipped (visibleInGame false) unless custom.
  const allItems = useMemo(() => {
    const base = [...items, ...customItems];
    return base.map((it) => {
      if (!isEnhancement(it)) return it;
      const s: EnhancementState = it.custom ? {} : (enhState[it.id] ?? {});
      return {
        ...it,
        visibleInGame: s.equipped ?? it.visibleInGame ?? (it.custom ? true : false),
        bearer: s.bearer ?? it.bearer ?? "",
        active: s.alive ?? it.active ?? true,
      };
    });
  }, [items, customItems, enhState]);

  const enhancements = useMemo(() => allItems.filter(isEnhancement), [allItems]);

  // All detachments present in the loaded data (plus "Core" if any Core-faction items exist).
  const detachmentOptions = useMemo(() => {
    const set = new Set<string>();
    for (const it of allItems) {
      if (it.detachment) set.add(it.detachment);
      else if (it.faction === "Core") set.add("Core");
    }
    return [...set].sort();
  }, [allItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = allItems.filter((it) => {
      if (DEBUG_FILTERS && isEnhancement(it)) {
        let dps = itemPhases(it);
        if (dps.length === 0) dps = ["Any Phase"];
        const dd = it.detachment ?? "";
        // eslint-disable-next-line no-console
        console.log("[bh-debug]", it.name, {
          storedPhases: dps,
          equipped: it.visibleInGame === true,
          bearerAlive: it.active !== false,
          sectionMatch: !section || it.section === section,
          detachmentMatch:
            dets.length === 0 || dets.includes(dd) || dd === "Core" || it.faction === "Core" || dd === "",
          phaseMatch:
            !phase || dps.includes(phase) || (phase !== "Any Phase" && dps.includes("Any Phase")),
        });
      }
      // Enhancements only appear in the game view once equipped in Setup.
      if (isEnhancement(it) && it.visibleInGame !== true) return false;
      if (favOnly && !isFav(it)) return false;
      if (hideInactive && it.custom && it.active === false) return false;
      if (section && it.section !== section) return false;
      if (dets.length > 0) {
        // Enabled detachments + Core items + general items with no detachment.
        const d = it.detachment ?? "";
        const relevant =
          dets.includes(d) || d === "Core" || it.faction === "Core" || d === "";
        if (!relevant) return false;
      }
      if (phase) {
        // Current Phase mode: item is relevant if any of its phases match,
        // or it applies to Any Phase. Equipped enhancements with no phase
        // data are treated as always relevant.
        let ps = itemPhases(it);
        if (ps.length === 0 && isEnhancement(it)) ps = ["Any Phase"];
        const relevant =
          ps.includes(phase) || (phase !== "Any Phase" && ps.includes("Any Phase"));
        if (!relevant) return false;
      }
      if (q) {
        const hay = [it.name, it.tag, it.faction, it.detachment, it.notes, it.bearer, ...itemPhases(it)]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (DEBUG_FILTERS) {
      // eslint-disable-next-line no-console
      console.log("[bh-debug] included:", result.map((r) => `${r.section}/${r.name}`));
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, query, phase, section, favOnly, favs, dets, hideInactive]);

  // Group results by phase, in game order. Multi-phase items appear in each
  // of their phase groups; unphased items go last under "General".
  const groups = useMemo(() => {
    const order: string[] = [...PHASES, "General"];
    const map = new Map<string, Item[]>();
    for (const it of filtered) {
      const ps = itemPhases(it).filter((p) => (PHASES as readonly string[]).includes(p));
      let keys = ps.length > 0 ? ps : ["General"];
      if (phase) {
        // Prefer the exact phase group over Any Phase so items tagged with
        // both (e.g. "use in Command, active all round") appear only once.
        keys = keys.includes(phase) ? [phase] : keys.filter((k) => k === "Any Phase");
      }
      if (keys.length === 0) keys = ["General"];
      for (const key of keys) {
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(it);
      }
    }
    for (const list of map.values()) {
      list.sort((a, b) => Number(isFav(b)) - Number(isFav(a)));
    }
    return order.filter((k) => map.has(k)).map((k) => ({ phase: k, items: map.get(k)! }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, favs, phase]);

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
    setSampleVersion(SAMPLE_DATA_VERSION);
    setExpandedId(null);
    // Note: enhancement setup (equipped/bearer/alive) and custom reminders
    // are intentionally preserved; they are keyed by item id.
  }

  function resetGameState() {
    if (confirm("Reset game state? Clears used-this-phase flags, CP and battle round. Your data, favorites and setup are kept.")) {
      setUsed({});
      setCp(0);
      setRound(1);
    }
  }

  // Patch enhancement setup state. Custom enhancements store the fields on the
  // item itself; everything else goes into the separate enhState overlay.
  function patchEnhancement(it: Item, patch: { equipped?: boolean; bearer?: string; alive?: boolean }) {
    if (it.custom) {
      setCustomItems(
        customItems.map((c) =>
          c.id === it.id
            ? {
                ...c,
                visibleInGame: patch.equipped ?? c.visibleInGame ?? true,
                bearer: patch.bearer ?? c.bearer,
                active: patch.alive ?? c.active,
              }
            : c
        )
      );
    } else {
      setEnhState({ ...enhState, [it.id]: { ...enhState[it.id], ...patch } });
    }
  }

  function saveCustomItem(item: Item) {
    const exists = customItems.some((c) => c.id === item.id);
    setCustomItems(
      exists ? customItems.map((c) => (c.id === item.id ? item : c)) : [...customItems, item]
    );
    setShowForm(false);
    setEditItem(null);
  }

  function toggleActive(it: Item) {
    setCustomItems(
      customItems.map((c) =>
        c.id === it.id ? { ...c, active: !(c.active ?? true) } : c
      )
    );
  }

  function deleteCustomItem(it: Item) {
    if (confirm(`Delete custom reminder "${it.name}"?`)) {
      setCustomItems(customItems.filter((c) => c.id !== it.id));
      if (expandedId === it.id) setExpandedId(null);
    }
  }

  function deleteAllCustom() {
    setCustomItems([]);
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
          <button
            className={`icon-btn ${showSetup ? "on-accent" : ""}`}
            onClick={() => {
              setShowSetup(!showSetup);
              setShowSettings(false);
            }}
            title="Setup (enhancements)"
            aria-label="Setup"
          >
            ⚑
          </button>
          <button className="icon-btn" onClick={resetGameState} title="Reset game state" aria-label="Reset game state">↺</button>
          <button
            className="icon-btn"
            onClick={() => {
              setShowSettings(!showSettings);
              setShowSetup(false);
            }}
            title="Settings"
            aria-label="Settings"
          >
            ⚙
          </button>
        </div>
      </header>

      {showSettings ? (
        <Settings
          dataUrl={dataUrl}
          itemCount={items.length}
          customCount={customItems.length}
          onLoadUrl={loadFromUrl}
          onResetToSample={resetToSample}
          onDeleteAllCustom={deleteAllCustom}
          onClose={() => setShowSettings(false)}
        />
      ) : showSetup ? (
        <SetupPanel
          enhancements={enhancements}
          onPatch={patchEnhancement}
          onClose={() => setShowSetup(false)}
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
              {(customItems.length > 0 || enhancements.length > 0) && (
                <button
                  className={`sec-chip det-chip ${hideInactive ? "on" : ""}`}
                  onClick={() => setHideInactive(!hideInactive)}
                  aria-pressed={hideInactive}
                >
                  Hide inactive
                </button>
              )}
            </div>

            {detachmentOptions.length > 0 && (
              <div className="chip-row chip-row-sections" aria-label="Detachment filter">
                <button
                  className={`sec-chip det-chip ${dets.length === 0 ? "on" : ""}`}
                  onClick={() => setDets([])}
                >
                  All detachments
                </button>
                {detachmentOptions.map((d) => (
                  <button
                    key={d}
                    className={`sec-chip det-chip ${dets.includes(d) ? "on" : ""}`}
                    onClick={() =>
                      setDets(dets.includes(d) ? dets.filter((x) => x !== d) : [...dets, d])
                    }
                    aria-pressed={dets.includes(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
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
                    key={`${g.phase}-${it.id}`}
                    item={it}
                    fav={isFav(it)}
                    used={!!used[it.id]}
                    expanded={expandedId === it.id}
                    onToggleFav={() => setFavs({ ...favs, [it.id]: !isFav(it) })}
                    onToggleUsed={() => setUsed({ ...used, [it.id]: !used[it.id] })}
                    onToggleExpand={() => setExpandedId(expandedId === it.id ? null : it.id)}
                    onToggleActive={
                      isEnhancement(it)
                        ? () => patchEnhancement(it, { alive: !(it.active !== false) })
                        : it.custom
                          ? () => toggleActive(it)
                          : undefined
                    }
                    onEdit={
                      it.custom
                        ? () => {
                            setEditItem(it);
                            setShowForm(true);
                          }
                        : undefined
                    }
                    onDelete={it.custom ? () => deleteCustomItem(it) : undefined}
                  />
                ))}
              </section>
            ))}
            <footer className="foot">
              Personal reference only. Placeholder data — add your own notes in Settings.
            </footer>
          </main>

          <button
            className="fab"
            onClick={() => {
              setEditItem(null);
              setShowForm(true);
            }}
            aria-label="Create custom item"
            title="Create custom item"
          >
            +
          </button>
        </>
      )}

      {showForm && (
        <CustomItemForm
          initial={editItem}
          onSave={saveCustomItem}
          onCancel={() => {
            setShowForm(false);
            setEditItem(null);
          }}
        />
      )}
    </div>
  );
}
