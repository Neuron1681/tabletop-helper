/**
 * Discipline selector for the Librarius Conclave "Select Psychic Discipline"
 * item. This is deliberately a small, self-contained widget rather than a
 * new generic architecture: the five disciplines are static domain data
 * (same spirit as PHASES/SECTIONS in types.ts), and the active selection is
 * owned by App.tsx and persisted the same way as every other piece of game
 * state (useLocalStorage), then passed down as plain props.
 */

interface Discipline {
  id: string;
  name: string;
  effect: string;
}

const DISCIPLINES: Discipline[] = [
  {
    id: "pyromancy",
    name: "Pyromancy",
    effect: 'Ranged attacks against enemies within 12" improve AP by 1.',
  },
  {
    id: "telekinesis",
    name: "Telekinesis",
    effect: "Subtract 1 from the Strength of ranged attacks targeting Psyker units.",
  },
  {
    id: "biomancy",
    name: "Biomancy",
    effect: 'Add 2" to the Move characteristic of models in Psyker units.',
  },
  {
    id: "telepathy",
    name: "Telepathy",
    effect: "Psyker units can ignore selected Weapon Skill, Ballistic Skill, and Hit-roll modifiers.",
  },
  {
    id: "divination",
    name: "Divination",
    effect: "Psyker units reroll Hit rolls of 1 and Wound rolls of 1.",
  },
];

interface Props {
  selected: string;
  onSelect: (id: string) => void;
  onClear: () => void;
}

export default function PsychicDisciplinePicker({ selected, onSelect, onClear }: Props) {
  const active = DISCIPLINES.find((d) => d.id === selected);

  return (
    <div className="discipline-picker">
      <div className="discipline-grid">
        {DISCIPLINES.map((d) => {
          const on = selected === d.id;
          return (
            <button
              key={d.id}
              type="button"
              className={`discipline-card ${on ? "on" : ""}`}
              onClick={() => onSelect(on ? "" : d.id)}
              aria-pressed={on}
            >
              <span className="discipline-name">{on ? "✓ " : ""}{d.name}</span>
              <span className="discipline-effect">{d.effect}</span>
            </button>
          );
        })}
      </div>
      <div className="discipline-active-row">
        <span className="discipline-active-label">
          {active ? (
            <>Active this battle round: <b>{active.name}</b></>
          ) : (
            "No discipline selected yet"
          )}
        </span>
        {active && (
          <button type="button" className="link-btn" onClick={onClear}>
            Clear selection
          </button>
        )}
      </div>
    </div>
  );
}
