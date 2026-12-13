// terrain.js — terrain changes the plan, visibly: forest is cover, a hill
// extends range and damage, the river slows and drowns the pushed, the
// shrine heals, fire burns and spreads, walls block, bridges carry.
export const TERRAIN = {
  ".": { name: "Plain", cost: 1, cover: 0, height: 0, fill: "#D9C491", edge: "#B39B63" },
  F: { name: "Forest — cover", cost: 2, cover: 3, height: 0, fill: "#7FA05A", edge: "#55703A" },
  H: { name: "Hill — +1 range", cost: 2, cover: 1, height: 1, fill: "#C8A96A", edge: "#96793F" },
  R: { name: "River — slow, drowns", cost: 3, cover: 0, height: -1, fill: "#3E7E8C", edge: "#2A5A66" },
  S: { name: "Shrine — heals 6", cost: 1, cover: 1, height: 0, fill: "#EDE3C8", edge: "#B8A678" },
  X: { name: "Fire — burns 8", cost: 2, cover: 0, height: 0, fill: "#D97B29", edge: "#A34E12" },
  B: { name: "Bridge", cost: 1, cover: 0, height: 0, fill: "#A97C50", edge: "#7A5836" },
  W: { name: "Wall — blocked", cost: 99, cover: 0, height: 2, fill: "#8D8578", edge: "#5E574C" },
};

export function terrainAt(battle, x, y) {
  if (y < 0 || y >= battle.map.length) return null;
  const row = battle.map[y];
  if (x < 0 || x >= row.length) return null;
  return TERRAIN[row[x]] || TERRAIN["."];
}

export function terrainLetter(battle, x, y) {
  if (y < 0 || y >= battle.map.length) return "W";
  return battle.map[y][x] || "W";
}

export function terrainCost(battle, x, y) {
  const t = terrainAt(battle, x, y);
  return t ? t.cost : 99;
}

export function coverFromForest(battle, x, y) {
  const t = terrainAt(battle, x, y);
  return t ? t.cover : 0;
}

export function rangeFromHill(battle, unit) {
  const t = terrainAt(battle, unit.x, unit.y);
  return unit.range + (t && t.height > 0 ? 1 : 0);
}

export function heightBonus(battle, attacker, defender) {
  const a = terrainAt(battle, attacker.x, attacker.y);
  const d = terrainAt(battle, defender.x, defender.y);
  const ah = a ? a.height : 0;
  const dh = d ? d.height : 0;
  return Math.max(-2, Math.min(3, (ah - dh) * 2));
}

export function riverSlow(battle, x, y) {
  return terrainLetter(battle, x, y) === "R";
}

export function shrineHeal(battle, unit) {
  return terrainLetter(battle, unit.x, unit.y) === "S" ? 6 : 0;
}

export function fireDamage(battle, x, y) {
  return terrainLetter(battle, x, y) === "X" ? 8 : 0;
}

export function pushHazard(battle, x, y) {
  const letter = terrainLetter(battle, x, y);
  if (letter === "R") return { damage: 12, label: "INTO THE RIVER −12" };
  if (letter === "X") return { damage: 14, label: "INTO THE FIRE −14" };
  return { damage: 0, label: "" };
}

export function spreadFire(battle, rng) {
  // One new fire tile per turn beside an existing one, seeded.
  const fires = [];
  battle.map.forEach((row, y) => {
    [...row].forEach((ch, x) => { if (ch === "X") fires.push([x, y]); });
  });
  if (!fires.length) return null;
  const [fx, fy] = fires[Math.floor(rng() * fires.length)];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const [dx, dy] = dirs[Math.floor(rng() * dirs.length)];
  const nx = fx + dx, ny = fy + dy;
  if (terrainLetter(battle, nx, ny) === ".") {
    const row = battle.map[ny].split("");
    row[nx] = "X";
    battle.map[ny] = row.join("");
    return [nx, ny];
  }
  return null;
}

export function terrainLegend() {
  return [
    ["F", "FOREST cover −3 dmg"],
    ["H", "HILL +1 range, +dmg"],
    ["R", "RIVER slow · push = −12"],
    ["S", "SHRINE heals 6"],
    ["X", "FIRE burns 8 · push = −14"],
    ["B", "BRIDGE hold it"],
  ];
}
