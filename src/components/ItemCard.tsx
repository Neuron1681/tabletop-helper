import type { Item } from "../types";
import { PHASE_SHORT, itemPhases, isEnhancement } from "../types";
import RemoteImage from "./RemoteImage";

interface Props {
  item: Item;
  fav: boolean;
  used: boolean;
  expanded: boolean;
  onToggleFav: () => void;
  onToggleUsed: () => void;
  onToggleExpand: () => void;
  // Active/alive toggle (custom items and equipped enhancements)
  onToggleActive?: () => void;
  // Custom-item-only actions
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ItemCard({
  item,
  fav,
  used,
  expanded,
  onToggleFav,
  onToggleUsed,
  onToggleExpand,
  onToggleActive,
  onEdit,
  onDelete,
}: Props) {
  const isStrat = item.section === "Stratagems";
  const isEnh = isEnhancement(item);
  const inactive = item.active === false;

  return (
    <div className={`card ${used ? "card-used" : ""} ${inactive ? "card-inactive" : ""}`}>
      <button className="card-main" onClick={onToggleExpand} aria-expanded={expanded}>
        <div className="card-left">
          {item.cp ? <span className="cp-badge">{item.cp}</span> : <span className="cp-badge cp-none">—</span>}
        </div>
        <div className="card-body">
          <div className="card-title-row">
            <span className="card-name">{item.name}</span>
          </div>
          <div className="card-tags">
            {itemPhases(item).map((p) => (
              <span key={p} className="chip chip-phase">{PHASE_SHORT[p] ?? p}</span>
            ))}
            {item.tag && <span className="chip">{item.tag}</span>}
            {item.oncePerPhase && <span className="chip chip-once">1/phase</span>}
            {item.oncePerBattle && <span className="chip chip-once">1/battle</span>}
            {(item.detachment || item.faction) && (
              <span className="chip chip-faction">{item.detachment || item.faction}</span>
            )}
            {item.bearer && <span className="chip">{item.bearer}</span>}
            {item.custom && <span className="chip">Custom</span>}
            {inactive && (
              <span className="chip chip-inactive">{isEnh ? "Bearer dead" : "Inactive"}</span>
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
          {item.bearer && (
            <div className="detail-row">
              <span className="detail-label">🛡 Bearer</span>
              <span className="detail-value">{item.bearer}</span>
            </div>
          )}
          {isStrat && (
            <button className={`used-btn ${used ? "used-on" : ""}`} onClick={onToggleUsed}>
              {used ? "✓ Used this phase — tap to clear" : "Mark used this phase"}
            </button>
          )}
          {(item.custom || (isEnh && onToggleActive)) && (
            <div className="custom-actions">
              {onToggleActive && (
                <button className={inactive ? "del" : "act-on"} onClick={onToggleActive}>
                  {isEnh
                    ? inactive ? "☠ Bearer dead" : "● Bearer alive"
                    : inactive ? "☠ Inactive / Dead" : "● Active / Alive"}
                </button>
              )}
              {item.custom && <button onClick={onEdit}>✎ Edit</button>}
              {item.custom && <button className="del" onClick={onDelete}>Delete</button>}
            </div>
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

      {(item.custom || isEnh) && !isStrat && !expanded && onToggleActive && (
        <button
          className={`used-dot ${inactive ? "" : "used-on"}`}
          onClick={onToggleActive}
          aria-label="Toggle active"
          title={inactive ? "Inactive / dead" : "Active / alive"}
        >
          {inactive ? "☠" : "●"}
        </button>
      )}
    </div>
  );
}
