import { useState } from "react";
import type { Item } from "../types";
import { PHASES, PHASE_SHORT, SECTIONS, itemPhases } from "../types";

interface Props {
  initial: Item | null;
  onSave: (item: Item) => void;
  onCancel: () => void;
}

/** Mobile-friendly modal form for creating/editing custom reminders. */
export default function CustomItemForm({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [section, setSection] = useState(initial?.section ?? "Unit Reminders");
  const [phases, setPhases] = useState<string[]>(initial ? itemPhases(initial) : []);
  const [faction, setFaction] = useState(initial?.faction ?? "");
  const [detachment, setDetachment] = useState(initial?.detachment ?? "");
  const [cp, setCp] = useState(initial?.cp ?? "");
  const [tag, setTag] = useState(initial?.tag ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [active, setActive] = useState(initial?.active ?? true);

  function togglePhase(p: string) {
    setPhases(phases.includes(p) ? phases.filter((x) => x !== p) : [...phases, p]);
  }

  function save() {
    if (!name.trim()) return;
    onSave({
      ...initial,
      id: initial?.id ?? `custom-${Date.now()}`,
      section,
      phases,
      name: name.trim(),
      cp: cp.trim(),
      tag: tag.trim(),
      faction: faction.trim(),
      detachment: detachment.trim(),
      imageUrl: imageUrl.trim(),
      notes: notes.trim(),
      favorite: initial?.favorite ?? false,
      active,
      custom: true,
    });
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{initial ? "Edit Custom Item" : "Create Custom Item"}</h2>

        <label className="form-label">Title *</label>
        <input
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Lieutenant wound reroll"
        />

        <label className="form-label">Description / notes</label>
        <textarea
          className="form-input form-textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What should you remember?"
        />

        <label className="form-label">Section</label>
        <select className="form-input" value={section} onChange={(e) => setSection(e.target.value)}>
          {SECTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <label className="form-label">Phases (tap all that apply)</label>
        <div className="phase-multiselect">
          {PHASES.map((p) => (
            <button
              key={p}
              type="button"
              className={`phase-chip ${phases.includes(p) ? "on" : ""}`}
              onClick={() => togglePhase(p)}
              aria-pressed={phases.includes(p)}
            >
              {PHASE_SHORT[p]}
            </button>
          ))}
        </div>

        <div className="form-row">
          <div>
            <label className="form-label">Faction (optional)</label>
            <input className="form-input" value={faction} onChange={(e) => setFaction(e.target.value)} />
          </div>
          <div>
            <label className="form-label">Detachment (optional)</label>
            <input className="form-input" value={detachment} onChange={(e) => setDetachment(e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label className="form-label">CP cost (optional)</label>
            <input className="form-input" value={cp} onChange={(e) => setCp(e.target.value)} placeholder="1CP" />
          </div>
          <div>
            <label className="form-label">Tag (optional)</label>
            <input className="form-input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="e.g. Lieutenant" />
          </div>
        </div>

        <label className="form-label">Image URL (optional, remote only)</label>
        <input
          className="form-input"
          type="url"
          inputMode="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…/card.png"
        />

        <div className="active-row">
          <button
            type="button"
            className={`switch-btn ${active ? "" : "off"}`}
            onClick={() => setActive(!active)}
          >
            {active ? "● Starts Active / Alive" : "☠ Starts Inactive / Dead"}
          </button>
        </div>

        <div className="modal-actions">
          <button className="ghost-btn" onClick={onCancel}>Cancel</button>
          <button className="primary-btn" onClick={save} disabled={!name.trim()}>
            {initial ? "Save changes" : "Add reminder"}
          </button>
        </div>
      </div>
    </div>
  );
}
