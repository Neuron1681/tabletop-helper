import type { Item } from "../types";

interface Props {
  enhancements: Item[];
  onPatch: (it: Item, patch: { equipped?: boolean; bearer?: string; alive?: boolean }) => void;
  onClose: () => void;
}

/** Best-effort points cost pulled from name/notes, e.g. "Fusillade (20 pts)". */
function pointsOf(it: Item): string | null {
  if (typeof it.points === "number") return `${it.points} pts`;
  const m = `${it.name} ${it.notes ?? ""}`.match(/(\d+)\s*(?:pts|points)/i);
  return m ? `${m[1]} pts` : null;
}

/**
 * Setup screen: pre-game list-building choices. Enhancements are grouped by
 * detachment; equip them to show them in the main game view, and flip the
 * bearer to Dead mid-game to gray them out without losing them.
 */
export default function SetupPanel({ enhancements, onPatch, onClose }: Props) {
  const groups = new Map<string, Item[]>();
  for (const it of enhancements) {
    const key = it.detachment || "No Detachment";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(it);
  }

  return (
    <div className="settings">
      <div className="settings-head">
        <h2>Setup</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close setup">✕</button>
      </div>

      <h3>Enhancements</h3>
      <p className="hint">
        Equip the enhancements in your list to show them in the game view. If the bearer
        dies mid-game, flip them to Dead — the card stays visible but grayed out.
      </p>

      {enhancements.length === 0 && (
        <p className="hint">No enhancements in your data yet. Add them via JSON or a custom item.</p>
      )}

      {[...groups.entries()].map(([det, list]) => (
        <section key={det}>
          <h2 className="group-head">{det}</h2>
          {list.map((it) => {
            const equipped = it.visibleInGame === true;
            const alive = it.active !== false;
            const pts = pointsOf(it);
            return (
              <div key={it.id} className={`setup-row ${equipped ? "" : "setup-row-dim"}`}>
                <div className="setup-info">
                  <div className="setup-name">
                    {it.name}
                    {pts && <span className="chip">{pts}</span>}
                    {it.tag && it.tag !== "Enhancement" && <span className="chip">{it.tag}</span>}
                  </div>
                  <input
                    className="form-input bearer-input"
                    placeholder="Bearer / character name (optional)"
                    value={it.bearer ?? ""}
                    onChange={(e) => onPatch(it, { bearer: e.target.value })}
                  />
                </div>
                <div className="setup-toggles">
                  <button
                    className={`setup-toggle ${equipped ? "on-good" : ""}`}
                    onClick={() => onPatch(it, { equipped: !equipped })}
                    aria-pressed={equipped}
                  >
                    {equipped ? "✓ Equipped" : "Not equipped"}
                  </button>
                  <button
                    className={`setup-toggle ${alive ? "on-good" : "on-bad"}`}
                    onClick={() => onPatch(it, { alive: !alive })}
                    aria-pressed={alive}
                    disabled={!equipped}
                    title={equipped ? "" : "Equip first"}
                  >
                    {alive ? "● Bearer alive" : "☠ Bearer dead"}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
