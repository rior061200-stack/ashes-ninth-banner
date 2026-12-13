// pathfinding.js — BFS movement over terrain costs, attack-range rings,
// push destinations and line-of-sight. The blue tiles and red tiles the
// player sees are exactly these sets, nothing hidden.
import { terrainCost, terrainLetter } from "./terrain.js";

export const GRID_W = 10;
export const GRID_H = 8;
export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function key(x, y) { return x + "," + y; }
export function inGrid(x, y) { return x >= 0 && x < GRID_W && y >= 0 && y < GRID_H; }
export function manhattan(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); }

export function occupiedBy(state, x, y, except) {
  return state.units.find((u) => u.hp > 0 && u !== except && u.x === x && u.y === y) || null;
}

// Dijkstra over terrain cost: forest and hills cost 2, the river costs 3,
// walls are impassable, units block. Returns Map key -> {x,y,cost,from}.
export function bfsReachable(battle, state, unit, movePoints) {
  const start = key(unit.x, unit.y);
  const seen = new Map([[start, { x: unit.x, y: unit.y, cost: 0, from: null }]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inGrid(nx, ny)) continue;
      const step = terrainCost(battle, nx, ny);
      if (step >= 99) continue;
      if (occupiedBy(state, nx, ny, unit)) continue;
      const cost = cur.cost + step;
      if (cost > movePoints) continue;
      const k = key(nx, ny);
      if (seen.has(k) && seen.get(k).cost <= cost) continue;
      seen.set(k, { x: nx, y: ny, cost, from: key(cur.x, cur.y) });
      queue.push({ x: nx, y: ny, cost });
    }
  }
  seen.delete(start);
  return seen;
}

export function pathTo(reachable, unit, x, y) {
  const path = [];
  let k = key(x, y);
  while (k && k !== key(unit.x, unit.y)) {
    const node = reachable.get(k);
    if (!node) break;
    path.unshift([node.x, node.y]);
    k = node.from;
  }
  return path;
}

// Every tile a unit could strike from where it stands (red overlay).
export function attackRing(unit, range) {
  const tiles = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const d = manhattan(unit.x, unit.y, x, y);
      if (d >= 1 && d <= range) tiles.push({ x, y, dist: d });
    }
  }
  return tiles;
}

export function foesInRange(state, unit, range) {
  return state.units.filter((u) =>
    u.hp > 0 && u.side !== unit.side &&
    manhattan(unit.x, unit.y, u.x, u.y) <= range &&
    manhattan(unit.x, unit.y, u.x, u.y) >= 1);
}

export function alliesInRange(state, unit, range) {
  return state.units.filter((u) =>
    u.hp > 0 && u.side === unit.side && u !== unit &&
    manhattan(unit.x, unit.y, u.x, u.y) <= range);
}

// Where a pushed unit lands: one tile away from the pusher, if free.
export function pushDestination(battle, state, pusher, target) {
  const dx = Math.sign(target.x - pusher.x);
  const dy = Math.sign(target.y - pusher.y);
  const nx = target.x + dx, ny = target.y + dy;
  if (!inGrid(nx, ny)) return { x: target.x, y: target.y, blocked: true, wall: true };
  if (terrainLetter(battle, nx, ny) === "W") {
    return { x: target.x, y: target.y, blocked: true, wall: true };
  }
  if (occupiedBy(state, nx, ny, target)) {
    return { x: target.x, y: target.y, blocked: true, wall: false };
  }
  return { x: nx, y: ny, blocked: false, wall: false };
}

// Forest and walls block shots; hills see over forest.
export function hasLineOfSight(battle, from, to) {
  const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
  if (steps <= 1) return true;
  const fromHill = terrainLetter(battle, from.x, from.y) === "H";
  for (let i = 1; i < steps; i++) {
    const x = Math.round(from.x + ((to.x - from.x) * i) / steps);
    const y = Math.round(from.y + ((to.y - from.y) * i) / steps);
    const letter = terrainLetter(battle, x, y);
    if (letter === "W") return false;
    if (letter === "F" && !fromHill) return false;
  }
  return true;
}

export function nearestFoe(state, unit) {
  let best = null, bestDist = 999;
  for (const u of state.units) {
    if (u.hp <= 0 || u.side === unit.side) continue;
    const d = manhattan(unit.x, unit.y, u.x, u.y);
    if (d < bestDist) { bestDist = d; best = u; }
  }
  return best;
}
