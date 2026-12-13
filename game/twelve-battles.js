// twelve-battles.js — the 12 named battles of the Ninth Banner campaign.
// Every battle is a map that ends: hold, defeat, escort or reach, with a
// turn limit the HUD counts down. Terrain letters: . plain, F forest cover,
// H hill (high ground), R river, S shrine, X fire, B bridge, W wall.
export const TWELVE_BATTLES = [
  { n: 1, name: "Ashes at the Toll Gate", objective: "DEFEAT ALL ENEMIES", kind: "defeat",
    turns: 8, place: "Toll Gate", note: "Eight banners marched away. The ninth stayed.",
    map: ["..........","..FF..HH..","..FF.RR...","....RR.FF.",".HH.RR....","....RR..FF","..FF...HH.",".........."],
    foes: ["spear","spear","archer","raider"] },
  { n: 2, name: "The Millrace Ambush", objective: "DEFEAT THE CAPTAIN", kind: "captain",
    turns: 9, place: "Millrace", note: "Push raiders into the race. The water does the rest.",
    map: ["..FF......","....RR.FF.",".HH.RR....","....RR.HH.","..FFRR....","....RR.FF.",".HH.RR....","....RR...."],
    foes: ["raider","raider","archer","captain","spear"] },
  { n: 3, name: "Shrine of Low Bells", objective: "ESCORT THE BELL-KEEPER", kind: "escort",
    turns: 9, place: "Low Bells", note: "The shrine heals whoever stands in its ring.",
    map: ["....FF....",".HH....FF.","....SS....",".FF.SS.HH.","....SS....","..FF..FF..",".HH....HH.",".........."],
    foes: ["archer","raider","spear","archer","raider"] },
  { n: 4, name: "Ford of Broken Carts", objective: "REACH THE FAR BANK", kind: "reach",
    turns: 8, place: "Broken Ford", note: "The river slows every boot. Hills see over it.",
    map: ["...RR.....",".FFRR.HH..","...RR.....",".HHRR.FF..","...RR.....",".FFRR..HH.","...RR.....","...RR.FF.."],
    foes: ["spear","archer","archer","raider","spear"] },
  { n: 5, name: "The Burning Granary", objective: "DEFEAT ALL ENEMIES", kind: "defeat",
    turns: 9, place: "Granary", note: "Fire spreads each turn. Shove them in, stay out.",
    map: ["..FF..XX..","....F.XX..",".HH...X...","....FF....","..FF....HH","....XX.FF.",".HH.XX....",".........."],
    foes: ["raider","raider","spear","archer","raider","spear"] },
  { n: 6, name: "Stair of the Ninth Bell", objective: "HOLD THE STAIR 6 TURNS", kind: "hold",
    turns: 6, place: "Ninth Stair", note: "High ground extends every bow and spear.",
    map: ["....HH....","...HHHH...","..HH..HH..",".FF....FF.","....SS....","..FF..FF..",".HH....HH.",".........."],
    foes: ["spear","spear","raider","archer","captain","raider"] },
  { n: 7, name: "Seven Bridge", objective: "HOLD THE BRIDGE — TURN 4/6", kind: "hold",
    turns: 6, place: "Seven Bridge", note: "One bridge, one banner, no second road home.",
    map: ["..FF.RR.HH",".HH..RR...","..F.BB.FF.","....BB.HH.",".FF.BB....","..HHRR.FF.","....RR....",".FF.RR.HH."],
    foes: ["captain","spear","archer","raider","spear","archer","raider"] },
  { n: 8, name: "Harbour of Salt Cranes", objective: "DEFEAT THE CAPTAIN", kind: "captain",
    turns: 10, place: "Salt Harbour", note: "Cranes, crates and crossfire over black water.",
    map: ["..WW..RR..",".FF...RR..","....HHRR..",".WW...FF..","....RR....",".FF.RR.WW.","....RR....",".HH.RR.FF."],
    foes: ["archer","archer","captain","spear","raider","spear"] },
  { n: 9, name: "The Orchard of Spears", objective: "DEFEAT ALL ENEMIES", kind: "defeat",
    turns: 10, place: "Spear Orchard", note: "Forest cover breaks every charge but yours.",
    map: [".FF.FF.FF.","FF..FF..FF",".FF....FF.","....SS....",".FF....FF.","FF..HH..FF",".FF.FF.FF.",".........."],
    foes: ["raider","spear","archer","raider","spear","archer","raider"] },
  { n: 10, name: "Causeway of Embers", objective: "REACH THE FAR BANK", kind: "reach",
    turns: 9, place: "Ember Causeway", note: "A road of ash between two burning fields.",
    map: ["XX......XX","XX..FF..XX",".X..BB..X.","....BB....",".X..BB..X.","XX..FF..XX","XX......XX","....SS...."],
    foes: ["spear","archer","captain","archer","spear","raider"] },
  { n: 11, name: "The Eight Empty Standards", objective: "HOLD THE SQUARE 7 TURNS", kind: "hold",
    turns: 7, place: "Standard Square", note: "Eight poles, eight absences, one cloth still flying.",
    map: ["..HH..HH..",".FF....FF.","....SS....",".HH.SS.HH.","....SS....",".FF....FF.","..HH..HH..",".........."],
    foes: ["captain","raider","archer","spear","raider","archer","spear"] },
  { n: 12, name: "Dawn over the Ninth Banner", objective: "DEFEAT THE WARLORD", kind: "captain",
    turns: 12, place: "Banner Dawn", note: "Whoever is still standing decides the ending.",
    map: ["..FF.HH.FF",".HH..SS...","..F.BB.F..","....BB....",".FF.BB.HH.","...RRRR...",".HH.RR.FF.",".........."],
    foes: ["warlord","captain","archer","spear","raider","archer","spear"] },
];

export const BATTLE_COUNT = TWELVE_BATTLES.length;

export function battleByNumber(n) {
  return TWELVE_BATTLES[Math.max(1, Math.min(TWELVE_BATTLES.length, n)) - 1];
}

export function objectiveText(battle, turn) {
  if (battle.kind === "hold") {
    const base = battle.objective.replace(/TURN \d+\/\d+/, "").replace(/\d+ TURNS/, "").replace(/[—-]\s*$/, "").trim();
    return base + " — TURN " + turn + "/" + battle.turns;
  }
  return battle.objective + " — TURN " + turn + "/" + battle.turns;
}

export function battleWon(battle, state) {
  const foesAlive = state.units.filter((u) => u.side === "enemy" && u.hp > 0);
  if (battle.kind === "defeat") return foesAlive.length === 0;
  if (battle.kind === "captain") {
    return !state.units.some((u) => u.side === "enemy" && u.boss && u.hp > 0);
  }
  if (battle.kind === "hold") return state.turn > battle.turns;
  if (battle.kind === "reach") {
    return state.units.some((u) => u.side === "player" && u.hp > 0 && u.x >= 8);
  }
  if (battle.kind === "escort") {
    const keeper = state.units.find((u) => u.escort);
    return !!keeper && keeper.hp > 0 && keeper.x >= 8;
  }
  return foesAlive.length === 0;
}

export function battleLost(battle, state) {
  const heroesAlive = state.units.some((u) => u.side === "player" && u.hp > 0);
  if (!heroesAlive) return true;
  const bearer = state.units.find((u) => u.banner);
  if (bearer && bearer.hp <= 0 && state.morale <= 0) return true;
  if (battle.kind === "escort") {
    const keeper = state.units.find((u) => u.escort);
    if (keeper && keeper.hp <= 0) return true;
  }
  if (battle.kind !== "hold" && state.turn > battle.turns) return true;
  return false;
}
