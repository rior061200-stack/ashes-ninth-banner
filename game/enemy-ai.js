// enemy-ai.js — a real enemy: BFS movement around terrain, target priority
// (the wounded, the shrine-holder, the banner-bearer), pushes toward river
// and fire when the shove is there, seeded tie-breaks so replays match.
import { bfsReachable, foesInRange, manhattan, pushDestination } from "./pathfinding.js";
import { coverFromForest, pushHazard, rangeFromHill } from "./terrain.js";

export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function targetPriority(state, enemy, hero) {
  let score = 0;
  score += (1 - hero.hp / hero.maxHp) * 40;      // finish the wounded
  if (hero.banner) score += 30;                  // break the banner
  if (hero.classId === "mender") score += 18;    // silence the healer
  if (hero.classId === "archer") score += 10;
  score -= manhattan(enemy.x, enemy.y, hero.x, hero.y) * 3;
  return score;
}

export function damageForecast(battle, attacker, defender) {
  const cover = coverFromForest(battle, defender.x, defender.y);
  const height = (battle.map[attacker.y][attacker.x] === "H" ? 2 : 0);
  const raw = attacker.atk + height - cover;
  return Math.max(1, raw);
}

export function chooseEnemyAction(battle, state, enemy, rng) {
  const range = rangeFromHill(battle, enemy);
  const heroes = state.units.filter((u) => u.side === "player" && u.hp > 0);
  if (!heroes.length) return { kind: "wait" };

  // 1) Push a hero into river or fire if the shove is available.
  for (const hero of heroes) {
    if (manhattan(enemy.x, enemy.y, hero.x, hero.y) !== 1) continue;
    const dest = pushDestination(battle, state, enemy, hero);
    if (!dest.blocked && pushHazard(battle, dest.x, dest.y).damage > 0) {
      return { kind: "push", target: hero, dest };
    }
  }

  // 2) Attack the highest-priority hero already in range.
  const inRange = foesInRange(state, enemy, range)
    .sort((a, b) => targetPriority(state, enemy, b) - targetPriority(state, enemy, a));
  if (inRange.length) return { kind: "attack", target: inRange[0] };

  // 3) Move: pick the reachable tile that brings the best hero into range,
  //    preferring forest cover and hills, avoiding fire and river.
  const reachable = bfsReachable(battle, state, enemy, enemy.move);
  const target = [...heroes].sort(
    (a, b) => targetPriority(state, enemy, b) - targetPriority(state, enemy, a))[0];
  let best = null, bestScore = -Infinity;
  for (const tile of reachable.values()) {
    const dist = manhattan(tile.x, tile.y, target.x, target.y);
    const letter = battle.map[tile.y][tile.x];
    let score = -dist * 10 - tile.cost;
    if (dist <= range) score += 60;
    if (letter === "F") score += 8;
    if (letter === "H") score += 10;
    if (letter === "X") score -= 50;
    if (letter === "R") score -= 18;
    score += rng() * 2; // seeded tie-break
    if (score > bestScore) { bestScore = score; best = tile; }
  }
  if (!best) return { kind: "wait" };
  const moved = { ...enemy, x: best.x, y: best.y };
  const after = foesInRange(state, moved, rangeFromHill(battle, moved))
    .sort((a, b) => targetPriority(state, enemy, b) - targetPriority(state, enemy, a));
  return {
    kind: "move-attack", to: { x: best.x, y: best.y },
    target: after.length ? after[0] : null,
  };
}

export function enemyTurnPlan(battle, state, rng) {
  return state.units
    .filter((u) => u.side === "enemy" && u.hp > 0)
    .map((enemy) => ({ enemy, action: chooseEnemyAction(battle, state, enemy, rng) }));
}
