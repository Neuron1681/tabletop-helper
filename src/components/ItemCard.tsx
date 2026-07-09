import type { Item } from "../types";
import { PHASE_SHORT } from "../types";
import RemoteImage from "./RemoteImage";

interface Props {
  item: Item;
  fav: boolean;
  used: boolean;
  expanded: boolean;
  onToggleFav: () => void;
  onToggleUsed: () => void;
  onToggleExpand: () => void;
}

export default function ItemCard({
  item,
  fav,
  used,
  expanded,
  onToggleFav,
  onToggleUsed,
  onToggleExpand,
}: Props) {
  const isStrat = item.section === "Stratagems";

  return (
    <div className={`card ${used ? "card-used" : ""}`}>
      <button className="card-main" onClick={onToggleExpand} aria-expanded={expanded}>
        <div className="card-left">
          {item.cp ? <span className="cp-badge">{item.cp}</span> : <span className="cp-badge cp-none">—</span>}
        </div>
        <div className="card-body">
          <div className="card-title-row">
            <span className="card-name">{item.name}</span>
          </div>
          <div className="card-tags">
            {item.phase && <span className="chip chip-phase">{PHASE_SHORT[item.phase] ?? item.phase}</span>}
            {item.tag && <span className="chip">{item.tag}</span>}
            {item.oncePerPhase && <span className="chip chip-once">1/phase</span>}
            {item.oncePerBattle && <span className="chip chip-once">1/battle</span>}
            {(item.detachment || item.faction) && (
              <span className="chip chip-faction">{item.detachment || item.faction}</span>
            )}
          </div>
          {!expanded && item.notes && <div className="card-note">{item.notes}</div>}
        </div>
      </button>

      <button
        className={`star-btn ${fav ? "star-on" : ""}`}
        onClick={onToggleFav}
        aria-label={fav ? "Remove favorite" : "Add favorite"}
      >
        {fav ? "★" : "☆"}
      </button>

      {expanded && (
        <div className="card-detail">
          {item.imageUrl && <RemoteImage src={item.imageUrl} alt={item.name} />}
          {item.notes && <p className="detail-notes">{item.notes}</p>}
          {item.timing && (
            <div className="detail-row">
              <span className="detail-label">⏱ When</span>
              <span className="detail-value timing">{item.timing}</span>
            </div>
          )}
          {item.target && (
            <div className="detail-row">
              <span className="detail-label">🎯 Target</span>
              <span className="detail-value">{item.target}</span>
            </div>
          )}
          {isStrat && (
            <button className={`used-btn ${used ? "used-on" : ""}`} onClick={onToggleUsed}>
              {used ? "✓ Used this phase — tap to clear" : "Mark used this phase"}
            </button>
          )}
        </div>
      )}

      {isStrat && !expanded && (
        <button
          className={`used-dot ${used ? "used-on" : ""}`}
          onClick={onToggleUsed}
          aria-label="Toggle used this phase"
        >
          {used ? "✓" : "○"}
        </button>
      )}
    </div>
  );
}
