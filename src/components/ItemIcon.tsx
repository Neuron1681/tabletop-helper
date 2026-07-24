import type { Item } from "../types";
import { isEnhancement } from "../types";

/**
 * Left-margin badge that conveys an item's *type* (stratagem, enhancement,
 * army rule, etc.) via a colour-coded glyph. Replaces the old CP badge; the
 * CP value now lives in the expanded "Cost" field.
 */

type IconKey =
  | "stratagem"
  | "enhancement"
  | "armyRule"
  | "detachmentRule"
  | "unitReminder"
  | "mission"
  | "note";

/** Map an item to its type key, preferring itemType and falling back to section. */
function iconKey(item: Item): IconKey {
  const t = item.itemType;
  if (t === "stratagem" || item.section === "Stratagems") return "stratagem";
  if (isEnhancement(item)) return "enhancement";
  if (t === "armyRule" || item.section === "Army Rules") return "armyRule";
  if (t === "detachmentRule" || item.section === "Detachment Rules") return "detachmentRule";
  if (t === "unitReminder" || item.section === "Unit Reminders") return "unitReminder";
  if (t === "missionReminder" || item.section === "Mission") return "mission";
  return "note";
}

const LABELS: Record<IconKey, string> = {
  stratagem: "Stratagem",
  enhancement: "Enhancement",
  armyRule: "Army rule",
  detachmentRule: "Detachment rule",
  unitReminder: "Unit reminder",
  mission: "Mission",
  note: "Note",
};

/** Glyph paths drawn on a 24x24 grid, stroked with currentColor. */
const GLYPHS: Record<IconKey, JSX.Element> = {
  stratagem: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 16.5h6" />
    </>
  ),
  enhancement: <path d="M12 3l1.9 5.4L19.5 10l-5.6 1.6L12 17l-1.9-5.4L4.5 10l5.6-1.6z" />,
  armyRule: <path d="M12 3l7 3v5c0 4.4-3 7.4-7 8.5-4-1.1-7-4.1-7-8.5V6z" />,
  detachmentRule: (
    <>
      <path d="M6 3v18" />
      <path d="M6 4.5h11l-2.6 3.5L17 11.5H6" />
    </>
  ),
  unitReminder: (
    <>
      <circle cx="12" cy="8" r="3.3" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </>
  ),
  mission: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M8.8 13.2l2.2 2.2 4-4" />
    </>
  ),
  note: (
    <>
      <path d="M4 20h4L18 10l-4-4L4 16z" />
      <path d="M13 7l4 4" />
    </>
  ),
};

export default function ItemIcon({ item }: { item: Item }) {
  const key = iconKey(item);
  return (
    <span className={`type-icon type-${key}`} role="img" aria-label={LABELS[key]} title={LABELS[key]}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {GLYPHS[key]}
      </svg>
    </span>
  );
}
