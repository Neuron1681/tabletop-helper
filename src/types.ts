import type { Phase } from "./phases";
import { PHASE_TO_CHIP } from "./phases";

export type ItemType =
  | "stratagem"
  | "enhancement"
  | "armyRule"
  | "detachmentRule"
  | "unitReminder"
  | "missionReminder"
  | "note";

export interface Item {
  id: string;
  section: string;
  phase?: string;
  /** Multi-phase support; takes precedence over `phase` if present. */
  phases?: string[];
  /**
   * Phase chip(s) displayed on the card. Distinct from `phases`, which drives
   * the phase-tab filter and may list every phase an effect applies in; `chips`
   * holds only the phase(s) worth surfacing as a label (usually the activation
   * phase from `timing`). Values reference the Phase enum.
   */
  chips?: Phase[];
  name: string;
  cp?: string;
  tag?: string;
  faction?: string;
  detachment?: string;
  imageUrl?: string;
  notes?: string;
  timing?: string;
  target?: string;
  favorite?: boolean;
  oncePerPhase?: boolean;
  oncePerBattle?: boolean;
  /** Custom (user-created) reminders only. */
  custom?: boolean;
  /** Alive/active state (custom reminders, enhancement bearers). Defaults to true. */
  active?: boolean;
  /** Optional list-building choice (e.g. enhancements). */
  optional?: boolean;
  /** Equipped: show in the main game viewport. Defaults false for enhancements. */
  visibleInGame?: boolean;
  /** Character carrying this enhancement. */
  bearer?: string;
  /** Points cost (enhancements). */
  points?: number;
  /** Semantic type; string-friendly so remote JSON stays compatible. */
  itemType?: ItemType | string;
  /** User-edited display text (stored separately; original notes never mutated). */
  overloadedText?: string;
  /**
   * Optional tactical/strategy commentary, distinct from the official rule
   * text in `notes`. Markdown-capable subset: `## heading`, blank-line
   * paragraphs, `- ` bullet lists, and `**bold**`. Rendered collapsed inside
   * the expanded card, never shown in place of the rules summary.
   */
  strategy?: string;
  /** User-edited strategy override (stored separately; original `strategy` never mutated). */
  overloadedStrategy?: string;
}

/** Per-item setup state stored separately so remote JSON reloads never wipe it. */
export interface EnhancementState {
  equipped?: boolean;
  bearer?: string;
  alive?: boolean;
}

export const PHASES = [
  "Command Phase",
  "Movement Phase",
  "Shooting Phase",
  "Charge Phase",
  "Fight Phase",
  "Any Phase",
  "Opponent's Turn",
] as const;

export const SECTIONS = [
  "Stratagems",
  "Enhancements",
  "Army Rules",
  "Detachment Rules",
  "Unit Reminders",
  "Mission",
  "Notes",
] as const;

export const PHASE_SHORT: Record<string, string> = {
  "Command Phase": "Command",
  "Movement Phase": "Move",
  "Shooting Phase": "Shoot",
  "Charge Phase": "Charge",
  "Fight Phase": "Fight",
  "Any Phase": "Any",
  "Opponent's Turn": "Opponent",
};

/**
 * The text shown for an item: prefers the user's override (`overloadedText`)
 * and falls back to the original source notes, which are never mutated.
 */
export function displayText(it: Item): string {
  return it.overloadedText ?? it.notes ?? "";
}

/**
 * The strategy commentary shown for an item: prefers the user's override
 * (`overloadedStrategy`) and falls back to the original `strategy`, which is
 * never mutated. Empty string when the item has no strategy content.
 */
export function displayStrategy(it: Item): string {
  return it.overloadedStrategy ?? it.strategy ?? "";
}

export function hasStrategy(it: Item): boolean {
  return displayStrategy(it).trim().length > 0;
}

/** All phases an item belongs to, supporting both `phase` and `phases`. */
export function itemPhases(it: Item): string[] {
  if (it.phases && it.phases.length > 0) return it.phases;
  return it.phase ? [it.phase] : [];
}

/**
 * Phase chip labels to render on the card. Prefers the explicit `chips` field;
 * falls back to mapping `itemPhases` through PHASE_TO_CHIP so custom items
 * (which set phases but no chips) still show a phase label.
 */
export function itemChips(it: Item): string[] {
  if (it.chips && it.chips.length > 0) return it.chips;
  return itemPhases(it).map((p) => PHASE_TO_CHIP[p] ?? p);
}

export function isEnhancement(it: Item): boolean {
  return it.itemType === "enhancement" || it.section === "Enhancements";
}

/**
 * Whether an enhancement is available under the current faction/detachment
 * selection. Centralized so the Setup list and the game view always agree.
 * - No detachment selected: every enhancement valid for the faction (browse mode).
 * - Detachment(s) selected: only enhancements of those detachments
 *   (Core / detachment-less enhancements stay available).
 * - Faction selected: enhancements belonging to other factions are unavailable.
 */
/**
 * Whether an item passes the current faction/detachment selection in the
 * game view. Centralized and shared with tests.
 * - Faction army rules are only granted while their faction is selected.
 * - With a faction selected, other factions' items are hidden entirely.
 * - With detachment(s) selected, only their items show, plus core/common
 *   items (detachment "Core", faction "Core", or no detachment at all).
 * - Never shows items from an unselected detachment or another faction.
 */
export function matchesSelection(it: Item, faction: string, dets: string[]): boolean {
  const f = it.faction ?? "";
  const factionBound = f !== "" && f !== "Core";
  if ((it.itemType === "armyRule" || it.section === "Army Rules") && factionBound && f !== faction) {
    return false;
  }
  if (faction && factionBound && f !== faction) return false;
  if (dets.length > 0) {
    const d = it.detachment ?? "";
    if (!(dets.includes(d) || d === "Core" || f === "Core" || d === "")) return false;
  }
  return true;
}

/**
 * Display order inside a phase group: detachment-specific items first (rank 0),
 * core/common items second (rank 1). Applies to every phase group including
 * "Any Phase". Favorites sort within each rank.
 */
export function displayRank(it: Item): number {
  const d = it.detachment ?? "";
  return d !== "" && d !== "Core" ? 0 : 1;
}

export function isEnhancementAvailable(it: Item, faction: string, dets: string[]): boolean {
  if (!isEnhancement(it)) return false;
  const f = it.faction ?? "";
  if (faction && f !== "" && f !== "Core" && f !== faction) return false;
  const d = it.detachment ?? "";
  if (dets.length > 0 && !(dets.includes(d) || d === "Core" || d === "")) return false;
  return true;
}

export function isValidItem(x: unknown): x is Item {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.section === "string"
  );
}
