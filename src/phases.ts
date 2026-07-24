/**
 * Battle phases, used both for the phase-tab filter and for the phase chip(s)
 * shown on each item card. The enum value is the exact label rendered on the
 * chip; `chips` arrays in the item data reference these values.
 */
export enum Phase {
  Command = "Command",
  Movement = "Move",
  Shooting = "Shoot",
  Charge = "Charge",
  Fight = "Fight",
  Any = "Any",
  Opponent = "Opponent",
}

/** All phase chip labels, in battle-round order. */
export const PHASE_VALUES: Phase[] = [
  Phase.Command,
  Phase.Movement,
  Phase.Shooting,
  Phase.Charge,
  Phase.Fight,
  Phase.Any,
  Phase.Opponent,
];

/** Long phase names (as used in `phase`/`phases` filter fields) -> chip value. */
export const PHASE_TO_CHIP: Record<string, Phase> = {
  "Command Phase": Phase.Command,
  "Movement Phase": Phase.Movement,
  "Shooting Phase": Phase.Shooting,
  "Charge Phase": Phase.Charge,
  "Fight Phase": Phase.Fight,
  "Any Phase": Phase.Any,
  "Opponent's Turn": Phase.Opponent,
};
