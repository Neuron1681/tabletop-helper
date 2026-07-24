import { useEffect, useMemo, useState } from "react";
import type { EnhancementState, Item } from "./types";
import { PHASES, PHASE_SHORT, SECTIONS, displayRank, displayStrategy, displayText, isEnhancement, isEnhancementAvailable, isValidItem, itemPhases, matchesSelection } from "./types";
import { useLocalStorage } from "./hooks";
import ItemCard from "./components/ItemCard";
import Settings from "./components/Settings";
import SetupPanel from "./components/SetupPanel";
import PsychicDisciplinePicker from "./components/PsychicDisciplinePicker";
import sampleData from "./data/data.json";

const SAMPLE = sampleData as Item[];

// Informational version of the bundled catalog (shown in Settings). The
// bundled data is never persisted, so it cannot go stale; bump this when
// data.json changes materially so you can tell what a device is running.
const SAMPLE_DATA_VERSION = 10;

// Id of the Librarius Conclave "Select Psychic Discipline" reminder, which
// gets the interactive discipline-picker widget instead of a generic card.
const PSYCHIC_DISCIPLINE_ITEM_ID = "select-psychic-discipline";

// TEMP DEBUG: open the app with ?debug in the URL to log per-enhancement
// filter decisions to the console. Remove when no longer needed.
const DEBUG_FILTERS =
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug");

export default function App() {
  // Persisted data + settings
  // Base catalog: bh:data caches REMOTE JSON only. Bundled sample data always
  // comes fresh from the build, so it can never go stale in localStorage.
  const [remoteItems, setRemoteItems] = useLocalStorage<Item[] | null>("bh:data", null);
  const [customItems, setCustomItems] = useLocalStorage<Item[]>("bh:custom", []);
  const [dataUrl, setDataUrl] = useLocalStorage<string>("bh:dataUrl", "");
  const [favs, setFavs] = useLocalStorage<Record<string, boolean>>("bh:favs", {});
  const [dets, setDets] = useLocalStorage<string[]>("bh:detachments", []);
  const [faction, setFaction] = useLocalStorage<string>("bh:faction", "");
  const [hideInactive, setHideInactive] = useLocalStorage<boolean>("bh:hideInactive", false);
  // Enhancement setup state (equipped / bearer / alive), stored separately by
  // item id so loading remote JSON never wipes these choices.
  const [enhState, setEnhState] = useLocalStorage<Record<string, EnhancementState>>("bh:enhState", {});
  // User text overrides, keyed by item id. Originals are never mutated.
  const [overrides, setOverrides] = useLocalStorage<Record<string, string>>("bh:overrides", {});
  // User strategy overrides, keyed by item id. Original `strategy` is never mutated.
  const [strategyOverrides, setStrategyOverrides] = useLocalStorage<Record<string, string>>("bh:strategyOverrides", {});
  const [dataVersion, setDataVersion] = useLocalStorage<number>("bh:dataVersion", 0);
  // Game state
  const [used, setUsed] = useLocalStorage<Record<string, boolean>>("bh:used", {});
  // Active psychic discipline for the current battle round (Librarius
  // Conclave). Same persistence pattern as every other piece of game state;
  // there's no battle-round counter in the app yet, so this is cleared by
  // the existing "Reset game state" control (see resetGameState below).
  const [discipline, setDiscipline] = useLocalStorage<string>("bh:discipline", "");
  // UI state
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<string>("");
  const [section, setSection] = useState<string>("");
  const [favOnly, setFavOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  // Active base catalog: remote JSON if configured (cached for offline use),
  // otherwise the bundled sample data straight from the build.
  const baseItems = dataUrl && remoteItems ? remoteItems : SAMPLE;

  // Version stamp is bookkeeping only (shown in Settings); the bundled catalog
  // is never persisted, so no stale-data migration is needed anymore.
  useEffect(() => {
    if (dataVersion !== SAMPLE_DATA_VERSION) setDataVersion(SAMPLE_DATA_VERSION);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isFav = (it: Item) => favs[it.id] ?? it.favorite ?? false;

  // Base + custom items, with enhancement setup state merged in.
  // Enhancements default to NOT equipped (visibleInGame false) unless custom.
  const allItems = useMemo(() => {
    const base = [...baseItems, ...customItems];
    return base.map((raw) => {
      // Text override overlay: display text prefers overloadedText; the
      // original notes stay untouched in the source data.
      let it = overrides[raw.id] !== undefined ? { ...raw, overloadedText: overrides[raw.id] } : raw;
      // Strategy override overlay: same pattern, kept fully separate from
      // the rule-text override so each can be reset independently.
      if (strategyOverrides[raw.id] !== undefined) {
        it = { ...it, overloadedStrategy: strategyOverrides[raw.id] };
      }
      if (!isEnhancement(it)) return it;
      const s: EnhancementState = it.custom ? {} : (enhState[it.id] ?? {});
      return {
        ...it,
        visibleInGame: s.equipped ?? it.visibleInGame ?? (it.custom ? true : false),
        bearer: s.bearer ?? it.bearer ?? "",
        active: s.alive ?? it.active ?? true,
      };
    });
  }, [baseItems, customItems, enhState, overrides, strategyOverrides]);

  // Enhancements available under the current faction/detachment selection
  // (drives the Setup list; the game view applies the same helper below).
  const enhancements = useMemo(
    () => allItems.filter((it) => isEnhancementAvailable(it, faction, dets)),
    [allItems, faction, dets]
  );

  // Factions present in the data ("Core" is faction-agnostic, not a faction).
  const factionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const it of allItems) {
      if (it.faction && it.faction !== "Core") set.add(it.faction);
    }
    return [...set].sort();
  }, [allItems]);

  // Detachments present in the data, scoped to the selected faction. "Core"
  // and faction-agnostic detachments are always available.
  const detachmentOptions = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const it of allItems) {
      const d = it.detachment || (it.faction === "Core" ? "Core" : "");
      if (!d) continue;
      if (!map.has(d)) map.set(d, new Set());
      if (it.faction) map.get(d)!.add(it.faction);
    }
    return [...map.entries()]
      .filter(
        ([d, fs]) =>
          !faction || d === "Core" || fs.has("Core") || fs.size === 0 || fs.has(faction)
      )
      .map(([d]) => d)
      .sort();
  }, [allItems, faction]);

  // If the faction changes, deselect detachments that are no longer valid.
  useEffect(() => {
    const pruned = dets.filter((d) => detachmentOptions.includes(d));
    if (pruned.length !== dets.length) setDets(pruned);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detachmentOptions]);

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
      // Enhancements: must be valid for the selected faction/detachments AND
      // equipped in Setup to appear in the game view. Equips of unavailable
      // enhancements stay in storage but are invalidated (never rendered).
      if (isEnhancement(it)) {
        if (!isEnhancementAvailable(it, faction, dets)) return false;
        if (it.visibleInGame !== true) return false;
      }
      // Centralized faction/detachment selection rules (see types.ts).
      if (!matchesSelection(it, faction, dets)) return false;
      if (favOnly && !isFav(it)) return false;
      if (hideInactive && it.custom && it.active === false) return false;
      if (section && it.section !== section) return false;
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
        // Strategy text is included so a stratagem matches on tactical
        // commentary too, but only ever surfaces the whole card — there is
        // no separate "strategy match" UI, so this can't leak a snippet
        // without the card itself matching.
        const hay = [it.name, it.tag, it.faction, it.detachment, displayText(it), displayStrategy(it), it.bearer, ...itemPhases(it)]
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
  }, [allItems, query, phase, section, favOnly, favs, dets, hideInactive, faction]);

  // Group results by phase, in game order. Multi-phase items appear in each
  // of their phase groups; unphased items go last under "General". There is no
  // standalone "Any Phase" group: any-phase items fold into the selected phase,
  // or (with no phase selected) into every real phase group.
  const groups = useMemo(() => {
    const realPhases = (PHASES as readonly string[]).filter((p) => p !== "Any Phase");
    const order: string[] = [...realPhases, "General"];
    const map = new Map<string, Item[]>();
    for (const it of filtered) {
      let ps = itemPhases(it).filter((p) => (PHASES as readonly string[]).includes(p));
      // "Any Phase" is not a group of its own — such items belong to every phase.
      if (ps.includes("Any Phase")) {
        ps = [...new Set([...ps.filter((p) => p !== "Any Phase"), ...realPhases])];
      }
      let keys = ps.length > 0 ? ps : ["General"];
      if (phase) {
        // With a phase selected, show each relevant item once, under that phase.
        keys = keys.includes(phase) ? [phase] : ["General"];
      }
      if (keys.length === 0) keys = ["General"];
      for (const key of keys) {
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(it);
      }
    }
    for (const list of map.values()) {
      // Detachment-specific items before core/common; favorites first within each.
      list.sort(
        (a, b) => displayRank(a) - displayRank(b) || Number(isFav(b)) - Number(isFav(a))
      );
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
    setRemoteItems(valid);
    setDataUrl(url);
    setExpandedId(null);
  }

  function resetToSample() {
    setRemoteItems(null);
    setDataUrl("");
    setExpandedId(null);
    // Note: enhancement setup (equipped/bearer/alive) and custom reminders
    // are intentionally preserved; they are keyed by item id.
  }

  function resetGameState() {
    if (confirm("Reset game state? Clears used-this-phase flags and the active psychic discipline. Your data, favorites and setup are kept.")) {
      setUsed({});
      setDiscipline("");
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

  function toggleActive(it: Item) {
    setCustomItems(
      customItems.map((c) =>
        c.id === it.id ? { ...c, active: !(c.active ?? true) } : c
      )
    );
  }

  function deleteAllCustom() {
    setCustomItems([]);
  }


  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">⚔️ Battle Helper</div>
        <div className="trackers">
          <button
            className={`icon-btn label-btn ${showSetup ? "on-accent" : ""}`}
            onClick={() => {
              setShowSetup(!showSetup);
              setShowSettings(false);
            }}
            title="Filters and army setup"
            aria-label="Filters"
          >
            Filters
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
          itemCount={baseItems.length}
          customCount={customItems.length}
          onLoadUrl={loadFromUrl}
          onResetToSample={resetToSample}
          onDeleteAllCustom={deleteAllCustom}
          onClose={() => setShowSettings(false)}
        />
      ) : showSetup ? (
        <SetupPanel
          enhancements={enhancements}
          reminders={customItems.filter((c) => !isEnhancement(c))}
          factionOptions={factionOptions}
          faction={faction}
          onSelectFaction={setFaction}
          detachmentOptions={detachmentOptions}
          dets={dets}
          onToggleDetachment={(d) =>
            setDets(dets.includes(d) ? dets.filter((x) => x !== d) : [...dets, d])
          }
          onPatch={patchEnhancement}
          onToggleReminder={toggleActive}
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
              {PHASES.filter((p) => p !== "Any Phase").map((p) => (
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
          </div>

          <main className="list">
            {phase && (
              <div className="phase-mode-banner">
                Showing <b>{phase}</b>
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
                    onSaveText={(text) => setOverrides({ ...overrides, [it.id]: text })}
                    onResetText={() => {
                      const next = { ...overrides };
                      delete next[it.id];
                      setOverrides(next);
                    }}
                    onSaveStrategy={(text) => setStrategyOverrides({ ...strategyOverrides, [it.id]: text })}
                    onResetStrategy={() => {
                      const next = { ...strategyOverrides };
                      delete next[it.id];
                      setStrategyOverrides(next);
                    }}
                    extra={
                      it.id === PSYCHIC_DISCIPLINE_ITEM_ID ? (
                        <PsychicDisciplinePicker
                          selected={discipline}
                          onSelect={setDiscipline}
                          onClear={() => setDiscipline("")}
                        />
                      ) : undefined
                    }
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
