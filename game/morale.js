// morale.js — the banner's morale is the chain that makes this game:
// a fallen ally drops it, a rescue or heal raises it, and morale reorders
// the turn queue and stretches the next unit's move. All of it is drawn.
export const MORALE_MAX = 100;

export function bannerMorale(state) {
  return Math.max(0, Math.min(MORALE_MAX, Math.round(state.morale)));
}

export function moraleBand(morale) {
  if (morale >= 75) return { label: "BANNER BLAZING", move: 1, initiative: 3, color: "#C0392B" };
  if (morale >= 50) return { label: "BANNER STEADY", move: 0, initiative: 1, color: "#D97B29" };
  if (morale >= 25) return { label: "BANNER WAVERING", move: 0, initiative: -1, color: "#8D8578" };
  return { label: "BANNER FALLING", move: -1, initiative: -3, color: "#3D4E6B" };
}

export function moraleShiftsInitiative(state, units) {
  const band = moraleBand(state.morale);
  return [...units]
    .filter((u) => u.hp > 0)
    .map((u) => ({
      unit: u,
      initiative: u.speed + (u.side === "player" ? band.initiative : 0) + (u.banner ? 2 : 0),
    }))
    .sort((a, b) => b.initiative - a.initiative || a.unit.name.localeCompare(b.unit.name))
    .map((entry) => entry.unit);
}

export function applyMoraleEvent(state, event, log) {
  const deltas = {
    allyFallen: -18, enemyFallen: 10, captainFallen: 22, healed: 8,
    rescued: 12, pushedIntoHazard: 14, bannerRaised: 15, allyWounded: -5,
    shrineHeld: 6, turnHeld: 4,
  };
  const delta = deltas[event] || 0;
  const before = bannerMorale(state);
  state.morale = Math.max(0, Math.min(MORALE_MAX, state.morale + delta));
  const after = bannerMorale(state);
  if (log && delta !== 0) {
    log.push("Morale " + before + " → " + after + " (" + (delta > 0 ? "+" : "") + delta + ")");
  }
  return after - before;
}

export function moveBonusFromMorale(state, unit) {
  if (unit.side !== "player") return 0;
  return moraleBand(state.morale).move;
}

export function moraleForecastText(state) {
  const band = moraleBand(state.morale);
  if (band.move > 0) return "Morale high: next hero +1 MOVE, acts sooner";
  if (band.move < 0) return "Morale broken: heroes −1 MOVE, act later";
  return "Morale steady: turn order holds";
}
