export interface Item {
  id: string;
  section: string;
  phase?: string;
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

export function isValidItem(x: unknown): x is Item {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.section === "string"
  );
}
