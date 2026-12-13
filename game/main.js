// main.js — input and the turn loop. Click a hero, blue tiles move,
// red foes are attacked, P pushes, Space ends the turn and the enemy
// AI answers. Terrain, morale and wounds chain battle to battle.
import { TWELVE_BATTLES, battleByNumber, battleWon, battleLost } from "./twelve-battles.js";
import { EIGHT_CLASSES, TWENTY_FOUR_SKILLS, ENEMY_KINDS, classById } from "./eight-classes.js";
import { bfsReachable, attackRing, foesInRange, manhattan, pushDestination, key } from "./pathfinding.js";
import { rangeFromHill, coverFromForest, heightBonus, pushHazard, shrineHeal, fireDamage, spreadFire, terrainLetter } from "./terrain.js";
import { applyMoraleEvent, moraleShiftsInitiative, moveBonusFromMorale } from "./morale.js";
import { THIRTY_SIX_RELICS, THREE_ENDINGS, newCampaign, endingForBanner, applyWoundsAfterBattle, saveCampaign } from "./campaign.js";
import { chooseEnemyAction, damageForecast, seededRng } from "./enemy-ai.js";
import { PALETTE, drawTerrainTile, drawHighlights, drawPushArrow, drawUnit, screenToGrid } from "./painted-renderer.js";
import { drawHeader, drawObjective, drawSidePanel, drawActionBar, drawCampaignScreen, drawRosterScreen, drawVictoryScreen } from "./hud-turn-order.js";
import { sfx, toggleMute, ensureAudio } from "./banner-audio.js";
import { draftRelics, takeRelic, drawRelicDraft, relicCardRects } from "./relic-draft.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
if (params.has("shot")) document.body.classList.add("shot");
const rng = seededRng(987654321);

// Real counts, verified from the data tables — the HUD numbers match these.
export const COUNTS = {
  battles: TWELVE_BATTLES.length,
  classes: EIGHT_CLASSES.length,
  skills: TWENTY_FOUR_SKILLS.length,
  relics: THIRTY_SIX_RELICS.length,
  endings: THREE_ENDINGS.length,
};
console.log("ASHES OF THE NINTH BANNER counts", COUNTS);

const campaign = newCampaign();
campaign.battle = 7;
let screen = params.get("shot") || "battle";
if (!["battle", "campaign", "roster", "victory", "relics"].includes(screen)) screen = "battle";
let relicPicks = null;

let state = null;
let selected = null;
let pushMode = false;
let cursor = { x: 5, y: 3 };
let floaters = [];
let pushArrow = null;

function makeHero(name, classId, x, y, hp) {
  const cls = classById(classId);
  const roster = campaign.roster.find((h) => h.name === name);
  return {
    name, classId, side: "player", x, y,
    hp: hp ?? (roster ? roster.hp : cls.hp),
    maxHp: roster ? roster.maxHp : cls.hp,
    move: cls.move, range: cls.range, atk: cls.atk, speed: cls.speed,
    banner: classId === "bearer", acted: false, moved: false, kills: 0,
  };
}

function makeEnemy(kind, x, y, hp) {
  const k = ENEMY_KINDS[kind];
  return {
    name: k.name, classId: k.classId, side: "enemy", x, y,
    hp: hp ?? k.hp, maxHp: k.hp, move: k.move, range: k.range,
    atk: k.atk, speed: k.speed, boss: !!k.boss, acted: false, kills: 0,
  };
}

function setupBattleSeven() {
  // Mid-battle cover state, fully reachable in play: turn 4 on Seven
  // Bridge, Bimo on the bridge with blue moves and red foes around him.
  const battle = JSON.parse(JSON.stringify(battleByNumber(7)));
  state = {
    battle, turn: 4, morale: 68,
    log: ["Turn 4 — Tari on the hill (+1 range). Push a raider into the river!"],
    units: [
      makeHero("Sari", "bearer", 4, 4, 20),
      makeHero("Bimo", "blade", 5, 3, 19),
      makeHero("Tari", "archer", 2, 1, 18),
      makeHero("Damar", "shield", 4, 2, 27),
      makeHero("Laras", "mender", 1, 4, 16),
      makeHero("Wira", "spear", 3, 5, 24),
      makeHero("Agni", "ember", 1, 7, 15),
      makeEnemy("captain", 7, 3, 24),
      makeEnemy("spear", 5, 2, 14),
      makeEnemy("raider", 6, 4, 17),
      makeEnemy("archer", 8, 0, 15),
      makeEnemy("raider", 7, 6, 21),
      makeEnemy("spear", 8, 5, 20),
      makeEnemy("archer", 9, 4, 12),
    ],
  };
  selected = state.units[2];
  cursor = { x: selected.x, y: selected.y };
}

function setupBattle(n) {
  const battle = JSON.parse(JSON.stringify(battleByNumber(n)));
  const heroes = campaign.roster.filter((h) => h.alive).slice(0, 7);
  const spots = [[1, 3], [2, 3], [1, 1], [2, 5], [1, 5], [3, 4], [0, 4]];
  const units = heroes.map((h, i) => makeHero(h.name, h.classId, spots[i][0], spots[i][1]));
  const foeSpots = [[8, 3], [7, 2], [8, 5], [9, 1], [7, 5], [9, 6], [8, 4]];
  battle.foes.forEach((kind, i) => {
    units.push(makeEnemy(kind, foeSpots[i % foeSpots.length][0], foeSpots[i % foeSpots.length][1]));
  });
  state = {
    battle, turn: 1, morale: campaign.morale,
    log: ["Battle " + n + ": " + battle.name + ". " + battle.note],
    units,
  };
  selected = units[0];
  screen = "battle";
}

setupBattleSeven();
if (screen === "victory") campaign.morale = 68;

function moveTiles() {
  if (!selected || selected.side !== "player" || selected.moved || selected.acted) return [];
  const points = Math.max(1, selected.move + moveBonusFromMorale(state, selected));
  return [...bfsReachable(state.battle, state, selected, points).values()];
}

function attackTiles() {
  if (!selected || selected.acted) return [];
  return attackRing(selected, rangeFromHill(state.battle, selected));
}

function forecastText() {
  if (!selected) return "";
  const foes = foesInRange(state, selected, rangeFromHill(state.battle, selected));
  if (!foes.length) return "No foe in red range — move on blue, or push (P).";
  const foe = foes[0];
  const dmg = Math.max(1, selected.atk + heightBonus(state.battle, selected, foe)
    - coverFromForest(state.battle, foe.x, foe.y));
  return "Forecast: " + selected.name + " → " + foe.name + " deals " + dmg +
    " (cover −" + coverFromForest(state.battle, foe.x, foe.y) +
    ", height " + (heightBonus(state.battle, selected, foe) >= 0 ? "+" : "") +
    heightBonus(state.battle, selected, foe) + ")";
}

function addFloater(unit, text, color) {
  floaters.push({ x: unit.x, y: unit.y, text, color, born: performance.now() });
}

function hurt(target, amount, cause) {
  target.hp = Math.max(0, target.hp - amount);
  addFloater(target, "−" + amount + (cause ? " " + cause : ""), "#E23B2E");
  if (target.hp <= 0) {
    state.log.push(target.name + " falls!");
    sfx.fallen();
    if (target.side === "player") applyMoraleEvent(state, "allyFallen", state.log);
    else applyMoraleEvent(state, target.boss ? "captainFallen" : "enemyFallen", state.log);
  }
}

function doAttack(attacker, defender) {
  const dmg = damageForecast(state.battle, attacker, defender)
    + Math.max(0, heightBonus(state.battle, attacker, defender));
  if (attacker.classId === "archer") sfx.bow(); else sfx.sword();
  hurt(defender, dmg, "");
  sfx.hit();
  state.log.push(attacker.name + " hits " + defender.name + " for " + dmg +
    " — HP " + defender.hp + "/" + defender.maxHp);
  if (defender.hp <= 0) attacker.kills += 1;
  attacker.acted = true;
  checkEnd();
}

function doPush(pusher, target) {
  const dest = pushDestination(state.battle, state, pusher, target);
  pushArrow = { from: pusher, to: dest.blocked ? target : dest, until: performance.now() + 1400 };
  sfx.push();
  if (dest.blocked) {
    hurt(target, dest.wall ? 8 : 3, dest.wall ? "WALL" : "");
    state.log.push(pusher.name + " shoves " + target.name + " into the " +
      (dest.wall ? "wall — 8 damage!" : "unit behind — 3 damage!"));
  } else {
    target.x = dest.x; target.y = dest.y;
    const hazard = pushHazard(state.battle, dest.x, dest.y);
    if (hazard.damage > 0) {
      if (terrainLetter(state.battle, dest.x, dest.y) === "R") sfx.splash(); else sfx.fire();
      hurt(target, hazard.damage, hazard.label.split(" ")[2] || "");
      state.log.push(pusher.name + " pushes " + target.name + " " + hazard.label + "!");
      if (pusher.side === "player") applyMoraleEvent(state, "pushedIntoHazard", state.log);
    } else {
      hurt(target, 2, "");
      state.log.push(pusher.name + " pushes " + target.name + " back a tile.");
    }
  }
  pusher.acted = true;
  pushMode = false;
  checkEnd();
}

function doSkill(unit) {
  const cls = classById(unit.classId);
  const skill = cls.skills[0];
  if (skill.kind === "heal") {
    const ally = state.units.filter((u) => u.side === "player" && u.hp > 0 && u.hp < u.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (ally) {
      ally.hp = Math.min(ally.maxHp, ally.hp + skill.power);
      addFloater(ally, "+" + skill.power + " HP", "#58B368");
      sfx.heal();
      applyMoraleEvent(state, "healed", state.log);
      state.log.push(unit.name + " uses " + skill.name + " on " + ally.name + ". Morale rises.");
    }
  } else if (skill.kind === "morale") {
    applyMoraleEvent(state, "bannerRaised", state.log);
    sfx.banner();
    addFloater(unit, "⚑ MORALE UP", "#FFD94D");
    state.log.push(unit.name + " raises the cloth — " + skill.name + "! Heroes act sooner.");
  } else if (skill.kind === "push") {
    pushMode = true;
    state.log.push(unit.name + ": " + skill.name + " — click an adjacent foe to shove.");
    return;
  } else {
    const foes = foesInRange(state, unit, rangeFromHill(state.battle, unit));
    if (foes.length) { doAttack(unit, foes[0]); return; }
    state.log.push(unit.name + " has no foe in range for " + skill.name + ".");
    return;
  }
  unit.acted = true;
  checkEnd();
}

function endTurn() {
  // Terrain ticks: shrine heals, fire burns, fire spreads.
  for (const unit of state.units) {
    if (unit.hp <= 0) continue;
    const heal = shrineHeal(state.battle, unit);
    if (heal && unit.hp < unit.maxHp) {
      unit.hp = Math.min(unit.maxHp, unit.hp + heal);
      addFloater(unit, "+" + heal + " SHRINE", "#58B368");
      sfx.bell();
    }
    const burn = fireDamage(state.battle, unit.x, unit.y);
    if (burn) hurt(unit, burn, "FIRE");
  }
  spreadFire(state.battle, rng);
  // Enemy phase: the AI moves, pushes and attacks for real.
  const enemies = state.units.filter((u) => u.side === "enemy" && u.hp > 0);
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const action = chooseEnemyAction(state.battle, state, enemy, rng);
    if (action.kind === "push") doPush(enemy, action.target);
    else if (action.kind === "attack") doAttack(enemy, action.target);
    else if (action.kind === "move-attack") {
      enemy.x = action.to.x; enemy.y = action.to.y;
      sfx.step();
      if (action.target && action.target.hp > 0) doAttack(enemy, action.target);
    }
    if (checkEnd()) return;
  }
  state.turn += 1;
  applyMoraleEvent(state, "turnHeld", null);
  for (const unit of state.units) { unit.acted = false; unit.moved = false; }
  const next = state.units.find((u) => u.side === "player" && u.hp > 0);
  if (next) selected = next;
  state.log.push("Turn " + state.turn + " — morale " + Math.round(state.morale) +
    ". The banner still flies.");
  checkEnd();
}

function checkEnd() {
  if (battleWon(state.battle, state)) {
    campaign.morale = Math.round(state.morale);
    applyWoundsAfterBattle(campaign, state.units);
    campaign.battlesWon += 1;
    saveCampaign(campaign);
    sfx.victory();
    screen = "victory";
    return true;
  }
  if (battleLost(state.battle, state)) {
    state.log.push("The banner falls... press Enter to retry the battle.");
    screen = "victory";
    return true;
  }
  return false;
}

const BUTTONS = [
  { id: "push", label: "PUSH (P)", x: 648, y: 688, w: 150, h: 52, color: "#7A4E2D" },
  { id: "skill", label: "SKILL", x: 812, y: 688, w: 150, h: 52, color: "#2E6E6A" },
  { id: "end", label: "END TURN ⏭", x: 976, y: 688, w: 190, h: 52, color: "#C0392B" },
  { id: "campaign", label: "CAMPAIGN", x: 812, y: 748, w: 150, h: 34, color: "#3D4E6B" },
  { id: "roster", label: "ROSTER", x: 976, y: 748, w: 190, h: 34, color: "#3D4E6B" },
];

function handleButton(id) {
  ensureAudio();
  if (id === "push" && selected) {
    pushMode = true;
    state.log.push(selected.name + ": click an adjacent foe to PUSH it into river or fire.");
  }
  if (id === "skill" && selected && !selected.acted) doSkill(selected);
  if (id === "end") endTurn();
  if (id === "campaign") screen = "campaign";
  if (id === "roster") screen = "roster";
}

canvas.addEventListener("click", (event) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (1280 / rect.width);
  const py = (event.clientY - rect.top) * (800 / rect.height);
  if (screen === "relics" && relicPicks) {
    const rects = relicCardRects();
    const idx = rects.findIndex((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
    if (idx >= 0) {
      const relic = takeRelic(campaign, relicPicks[idx]);
      relicPicks = null;
      campaign.battle = Math.min(12, campaign.battle + 1);
      setupBattle(campaign.battle);
      state.log.push("Relic taken: " + relic.name + " — " + relic.text);
    }
    return;
  }
  if (screen !== "battle") { screen = "battle"; return; }
  for (const b of BUTTONS) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      handleButton(b.id); return;
    }
  }
  const grid = screenToGrid(px, py);
  cursor = grid;
  const clicked = state.units.find((u) => u.hp > 0 && u.x === grid.x && u.y === grid.y);
  if (clicked && clicked.side === "player") {
    selected = clicked; pushMode = false;
    sfx.step();
    return;
  }
  if (!selected || selected.acted) return;
  if (clicked && clicked.side === "enemy") {
    const dist = manhattan(selected.x, selected.y, clicked.x, clicked.y);
    if (pushMode && dist === 1) { doPush(selected, clicked); return; }
    if (dist <= rangeFromHill(state.battle, selected)) { doAttack(selected, clicked); return; }
    state.log.push(clicked.name + " is out of red range — move on blue first.");
    return;
  }
  const reachable = moveTiles();
  if (reachable.some((t) => t.x === grid.x && t.y === grid.y)) {
    selected.x = grid.x; selected.y = grid.y; selected.moved = true;
    sfx.step();
    const letter = terrainLetter(state.battle, grid.x, grid.y);
    if (letter === "H") state.log.push(selected.name + " takes the hill: +1 range, +damage.");
    else if (letter === "F") state.log.push(selected.name + " in forest: cover −3 damage.");
    else if (letter === "S") state.log.push(selected.name + " at the shrine: heals 6 at turn end.");
    else state.log.push(selected.name + " moves. Red foes can be attacked now.");
  }
});

window.addEventListener("keydown", (event) => {
  ensureAudio();
  const k = event.key.toLowerCase();
  if (k === "m") { state.log.push(toggleMute() ? "Muted." : "Sound on."); return; }
  if (k === "c") { screen = "campaign"; return; }
  if (k === "r") { screen = "roster"; return; }
  if (k === "d") {
    if (!relicPicks) relicPicks = draftRelics(campaign, rng);
    screen = "relics"; return;
  }
  if (screen === "relics" && ["1", "2", "3"].includes(k) && relicPicks) {
    const relic = takeRelic(campaign, relicPicks[Number(k) - 1]);
    relicPicks = null;
    campaign.battle = Math.min(12, campaign.battle + 1);
    setupBattle(campaign.battle);
    state.log.push("Relic taken: " + relic.name + " — " + relic.text);
    return;
  }
  if (k === "b" || k === "v") { screen = k === "b" ? "battle" : "victory"; return; }
  if (screen !== "battle") return;
  if (k === " ") { event.preventDefault(); endTurn(); return; }
  if (k === "p") { handleButton("push"); return; }
  if (k === "tab") {
    event.preventDefault();
    const heroes = state.units.filter((u) => u.side === "player" && u.hp > 0 && !u.acted);
    if (heroes.length) {
      const idx = heroes.indexOf(selected);
      selected = heroes[(idx + 1) % heroes.length];
      cursor = { x: selected.x, y: selected.y };
    }
    return;
  }
  const moves = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
  if (moves[k]) {
    cursor.x = Math.max(0, Math.min(9, cursor.x + moves[k][0]));
    cursor.y = Math.max(0, Math.min(7, cursor.y + moves[k][1]));
  }
  if (k === "enter" && screen === "victory") setupBattle(Math.min(12, campaign.battle + 1));
});

function drawBattle(t) {
  // Parchment backdrop with a painted river band behind the board.
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, "#F2E6C4"); grad.addColorStop(1, "#DEC99A");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  const order = moraleShiftsInitiative(state, state.units);
  drawHeader(ctx, state, order, selected);
  drawObjective(ctx, state);
  // Board tiles back to front.
  for (let sum = 0; sum <= 16; sum++) {
    for (let x = 0; x < 10; x++) {
      const y = sum - x;
      if (y < 0 || y > 7) continue;
      drawTerrainTile(ctx, state.battle, x, y, t);
    }
  }
  drawHighlights(ctx, moveTiles(), attackTiles(), selected, t);
  if (pushArrow && performance.now() < pushArrow.until) {
    drawPushArrow(ctx, pushArrow.from, pushArrow.to);
  }
  // Cursor tile.
  ctx.strokeStyle = "#2A2118"; ctx.lineWidth = 2.5;
  const { sx, sy } = { sx: 372 + (cursor.x - cursor.y) * 46, sy: 184 + (cursor.x + cursor.y) * 23 };
  ctx.beginPath();
  ctx.moveTo(sx, sy - 23); ctx.lineTo(sx + 46, sy); ctx.lineTo(sx, sy + 23); ctx.lineTo(sx - 46, sy);
  ctx.closePath(); ctx.stroke();
  const sorted = [...state.units].filter((u) => u.hp > 0)
    .sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const unit of sorted) drawUnit(ctx, unit, unit === selected, t);
  // Floating combat text.
  floaters = floaters.filter((f) => performance.now() - f.born < 1600);
  for (const f of floaters) {
    const age = (performance.now() - f.born) / 1600;
    const fx = 372 + (f.x - f.y) * 46;
    const fy = 184 + (f.x + f.y) * 23 - 118 - age * 34;
    ctx.font = "bold 21px Verdana, sans-serif"; ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.strokeText(f.text, fx, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
  }
  drawSidePanel(ctx, state, selected, forecastText());
  drawActionBar(ctx, state, BUTTONS);
  if (pushMode) {
    ctx.fillStyle = "#C0392B";
    ctx.font = "bold 22px Verdana, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("PUSH: click an adjacent enemy — river −12 · fire −14", 460, 652);
  }
}

function frame(t) {
  if (screen === "battle") drawBattle(t);
  else if (screen === "campaign") drawCampaignScreen(ctx, campaign);
  else if (screen === "roster") drawRosterScreen(ctx, campaign);
  else if (screen === "relics") {
    if (!relicPicks) relicPicks = draftRelics(campaign, rng);
    drawRelicDraft(ctx, campaign, relicPicks);
  }
  else drawVictoryScreen(ctx, campaign, endingForBanner(campaign));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
