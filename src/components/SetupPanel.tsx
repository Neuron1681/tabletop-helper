import type { Item } from "../types";

interface Props {
  enhancements: Item[];
  /** Custom (user-created) non-enhancement reminders with alive/dead state. */
  reminders: Item[];
  factionOptions: string[];
  faction: string;
  onSelectFaction: (f: string) => void;
  detachmentOptions: string[];
  dets: string[];
  onToggleDetachment: (d: string) => void;
  onPatch: (it: Item, patch: { equipped?: boolean; bearer?: string; alive?: boolean }) => void;
  onToggleReminder: (it: Item) => void;
  onClose: () => void;
}

/** Best-effort points cost pulled from data or name/notes, e.g. "(20 pts)". */
function pointsOf(it: Item): string | null {
  if (typeof it.points === "number") return `${it.points} pts`;
  const m = `${it.name} ${it.notes ?? ""}`.match(/(\d+)\s*(?:pts|points)/i);
  return m ? `${m[1]} pts` : null;
}

/**
 * Army Setup drawer: persistent list-building configuration that doesn't
 * belong in the live-game viewport — faction (placeholder), detachment
 * selection, enhancement equips, and character reminder alive/dead state.
 */
export default function SetupPanel({
  enhancements,
  reminders,
  factionOptions,
  faction,
  onSelectFaction,
  detachmentOptions,
  dets,
  onToggleDetachment,
  onPatch,
  onToggleReminder,
  onClose,
}: Props) {
  const groups = new Map<string, Item[]>();
  for (const it of enhancements) {
    const key = it.detachment || "No Detachment";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(it);
  }

  return (
    <div className="settings">
      <div className="settings-head">
        <h2>Army Setup</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close army setup">✕</button>
      </div>

      <h3>Army / Faction</h3>
      <p className="hint">
        Pick your faction to unlock its army rules (e.g. Oath of Moment) and narrow
        the detachment list below. Detachments from other factions are hidden and
        deselected automatically.
      </p>
      <div className="chip-row chip-row-sections" aria-label="Faction selector">
        {factionOptions.map((f) => (
          <button
            key={f}
            className={`sec-chip det-chip ${faction === f ? "on" : ""}`}
            onClick={() => onSelectFaction(faction === f ? "" : f)}
            aria-pressed={faction === f}
          >
            {f}
          </button>
        ))}
      </div>

      <h3>Detachments</h3>
      <p className="hint">
        Choose the detachment(s) in your list. The game view shows their items plus Core
        and general entries. Saved on this device.
      </p>
      <div className="chip-row chip-row-sections" aria-label="Detachment filter">
        {detachmentOptions.map((d) => (
          <button
            key={d}
            className={`sec-chip det-chip ${dets.includes(d) ? "on" : ""}`}
            onClick={() => onToggleDetachment(d)}
            aria-pressed={dets.includes(d)}
          >
            {d}
          </button>
        ))}
      </div>

      <h3>Enhancements</h3>
      <p className="hint">
        Showing enhancements for your selected faction and detachment(s) — with no
        detachment selected you can browse everything your faction offers. Equip the ones
        in your list to show them in the game view; if the bearer dies mid-game, flip
        them to Dead and the card stays visible but grayed out.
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

      <h3>Unit / Character Reminders</h3>
      <p className="hint">
        Your custom reminders. Mark a model Dead to gray out its reminder in the game view
        without deleting it.
      </p>
      {reminders.length === 0 && (
        <p className="hint">No custom reminders yet — use the + button in the game view to add one.</p>
      )}
      {reminders.map((it) => {
        const alive = it.active !== false;
        return (
          <div key={it.id} className="setup-row">
            <div className="setup-info">
              <div className="setup-name">
                {it.name}
                {it.tag && <span className="chip">{it.tag}</span>}
              </div>
              {it.notes && <p className="hint" style={{ margin: "4px 0 0" }}>{it.notes}</p>}
            </div>
            <div className="setup-toggles">
              <button
                className={`setup-toggle ${alive ? "on-good" : "on-bad"}`}
                onClick={() => onToggleReminder(it)}
                aria-pressed={alive}
              >
                {alive ? "● Alive / Active" : "☠ Dead / Inactive"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
