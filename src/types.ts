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

/** All phases an item belongs to, supporting both `phase` and `phases`. */
export function itemPhases(it: Item): string[] {
  if (it.phases && it.phases.length > 0) return it.phases;
  return it.phase ? [it.phase] : [];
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
