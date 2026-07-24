import { useState } from "react";
import type { ReactNode } from "react";
import type { Item } from "../types";
import { PHASE_SHORT, displayStrategy, displayText, hasStrategy, isEnhancement, itemPhases } from "../types";
import ItemIcon from "./ItemIcon";
import RemoteImage from "./RemoteImage";
import StrategyMarkdown from "./StrategyMarkdown";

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
  // Text override editing (stored separately as overloadedText)
  onSaveText?: (text: string) => void;
  onResetText?: () => void;
  // Strategy override editing (stored separately as overloadedStrategy)
  onSaveStrategy?: (text: string) => void;
  onResetStrategy?: () => void;
  // Optional item-specific widget rendered in the normal expanded body,
  // above the Strategy block. Used by one-off interactive items (e.g. the
  // psychic discipline picker) without adding item-type branching here.
  extra?: ReactNode;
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
  onSaveText,
  onResetText,
  onSaveStrategy,
  onResetStrategy,
  extra,
}: Props) {
  const isStrat = item.section === "Stratagems";
  const isEnh = isEnhancement(item);
  const inactive = item.active === false;
  const text = displayText(item);
  const hasOverride = item.overloadedText !== undefined;
  const strategyText = displayStrategy(item);
  const showStrategyFeature = hasStrategy(item);
  const hasStrategyOverride = item.overloadedStrategy !== undefined;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [stratOpen, setStratOpen] = useState(false);
  const [editingStrategy, setEditingStrategy] = useState(false);
  const [stratDraft, setStratDraft] = useState("");

  function openEditor() {
    setDraft(text); // editor opens with the currently displayed text
    setEditing(true);
  }

  function openStrategyEditor() {
    setStratDraft(strategyText);
    setEditingStrategy(true);
  }

  return (
    <div className={`card ${used ? "card-used" : ""} ${inactive ? "card-inactive" : ""}`}>
      <button className="card-main" onClick={onToggleExpand} aria-expanded={expanded}>
        <div className="card-left">
          <ItemIcon item={item} />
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
            {hasOverride && <span className="chip chip-edited">edited</span>}
            {inactive && (
              <span className="chip chip-inactive">{isEnh ? "Bearer dead" : "Inactive"}</span>
            )}
          </div>
          {!expanded && text && <div className="card-note">{text}</div>}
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
          {editing ? (
            <div className="text-editor">
              <textarea
                className="form-input form-textarea"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Edit display text"
              />
              <div className="custom-actions">
                <button
                  className="act-on"
                  onClick={() => {
                    onSaveText?.(draft);
                    setEditing(false);
                  }}
                >
                  Save
                </button>
                {hasOverride && (
                  <button
                    className="del"
                    onClick={() => {
                      onResetText?.();
                      setEditing(false);
                    }}
                    title="Restore the original text"
                  >
                    Reset
                  </button>
                )}
                <button onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            text && <p className="detail-notes">{text}</p>
          )}

          {item.cp && (
            <div className="detail-row">
              <span className="detail-label">◈ Cost</span>
              <span className="detail-value cost">{item.cp}</span>
            </div>
          )}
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
          {item.imageUrl && <RemoteImage src={item.imageUrl} alt={item.name} />}

          {extra}

          {showStrategyFeature && (
            <div className="strategy-block">
              <button
                type="button"
                className="strategy-toggle"
                onClick={() => setStratOpen(!stratOpen)}
                aria-expanded={stratOpen}
              >
                <span className="strategy-toggle-label">💡 Strategy</span>
                <span className={`strategy-chevron ${stratOpen ? "open" : ""}`} aria-hidden="true">
                  ›
                </span>
              </button>
              {stratOpen && (
                <div className="strategy-panel">
                  {editingStrategy ? (
                    <div className="text-editor">
                      <textarea
                        className="form-input form-textarea"
                        value={stratDraft}
                        onChange={(e) => setStratDraft(e.target.value)}
                        aria-label="Edit strategy text"
                      />
                      <div className="custom-actions">
                        <button
                          className="act-on"
                          onClick={() => {
                            onSaveStrategy?.(stratDraft);
                            setEditingStrategy(false);
                          }}
                        >
                          Save
                        </button>
                        {hasStrategyOverride && (
                          <button
                            className="del"
                            onClick={() => {
                              onResetStrategy?.();
                              setEditingStrategy(false);
                            }}
                            title="Restore the original strategy text"
                          >
                            Reset
                          </button>
                        )}
                        <button onClick={() => setEditingStrategy(false)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <StrategyMarkdown text={strategyText} />
                      {(onSaveStrategy || (onResetStrategy && hasStrategyOverride)) && (
                        <div className="custom-actions">
                          {onSaveStrategy && <button onClick={openStrategyEditor}>✎ Edit</button>}
                          {onResetStrategy && hasStrategyOverride && (
                            <button
                              className="del"
                              onClick={onResetStrategy}
                              title="Restore the original strategy text"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {isStrat && (
            <button className={`used-btn ${used ? "used-on" : ""}`} onClick={onToggleUsed}>
              {used ? "✓ Used this phase — tap to clear" : "Mark used this phase"}
            </button>
          )}
          {(onToggleActive || (onSaveText && !editing)) && (
            <div className="custom-actions">
              {onToggleActive && (
                <button className={inactive ? "del" : "act-on"} onClick={onToggleActive}>
                  {isEnh
                    ? inactive ? "☠ Bearer dead" : "● Bearer alive"
                    : inactive ? "☠ Inactive / Dead" : "● Active / Alive"}
                </button>
              )}
              {onSaveText && !editing && (
                <button onClick={openEditor}>✎ Edit</button>
              )}
              {onResetText && !editing && hasOverride && (
                <button className="del" onClick={onResetText} title="Restore the original text">
                  Reset
                </button>
              )}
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
