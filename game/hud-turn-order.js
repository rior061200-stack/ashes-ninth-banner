// hud-turn-order.js — turn-order portraits, objective banner, morale
// meter, the big scale numbers, campaign map, roster and victory screens.
import { PALETTE } from "./painted-renderer.js";
import { classById } from "./eight-classes.js";
import { bannerMorale, moraleBand, moraleForecastText } from "./morale.js";
import { TWELVE_BATTLES, objectiveText } from "./twelve-battles.js";
import { THIRTY_SIX_RELICS } from "./campaign.js";
import { terrainLegend, rangeFromHill } from "./terrain.js";

export function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || "rgba(36,28,18,0.94)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "#D9A441"; ctx.lineWidth = 2; ctx.stroke();
}

export function drawHeader(ctx, state, order, activeUnit) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, 1280, 92);
  ctx.fillStyle = "#D9A441"; ctx.fillRect(0, 92, 1280, 3);
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFD94D";
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("ASHES OF THE NINTH BANNER", 18, 36);
  ctx.fillStyle = "#EFE3C2";
  ctx.font = "bold 16px Verdana, sans-serif";
  ctx.fillText("TURN-BASED TACTICS · BATTLE " + state.battle.n + " OF 12 · " +
    state.battle.name.toUpperCase(), 18, 64);
  // Turn order portraits, big, active one ringed in gold.
  ctx.fillStyle = "#EFE3C2";
  ctx.font = "bold 14px Verdana, sans-serif"; ctx.textAlign = "right";
  ctx.fillText("TURN ORDER →", 742, 24);
  const startX = 752, step = 40;
  order.slice(0, 13).forEach((unit, i) => {
    const cx = startX + i * step, cy = 52;
    const cls = classById(unit.classId);
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = unit.side === "player" ? cls.color : "#5E3A34";
    ctx.fill();
    ctx.lineWidth = unit === activeUnit ? 5 : 2.5;
    ctx.strokeStyle = unit === activeUnit ? "#FFD94D"
      : unit.side === "player" ? "#1E7A74" : PALETTE.vermilion;
    ctx.stroke();
    ctx.fillStyle = cls.skin;
    ctx.beginPath(); ctx.arc(cx, cy - 4, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 11px Verdana, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(unit.side === "player" ? unit.name.toUpperCase() : unit.boss ? "CAPT" : cls.name.toUpperCase().slice(0, 4), cx, cy + 31);
    if (unit.banner) {
      ctx.fillStyle = PALETTE.vermilion;
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy - 26); ctx.lineTo(cx + 26, cy - 21); ctx.lineTo(cx + 10, cy - 15);
      ctx.closePath(); ctx.fill();
    }
  });
}

export function drawObjective(ctx, state) {
  panel(ctx, 16, 106, 560, 52, "rgba(192,57,43,0.95)");
  ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "left";
  ctx.font = "bold 25px Verdana, sans-serif";
  ctx.fillText("⚑ " + objectiveText(state.battle, state.turn), 32, 141);
  ctx.font = "bold 15px Verdana, sans-serif";
  ctx.fillStyle = PALETTE.ink;
  const foes = state.units.filter((u) => u.side === "enemy" && u.hp > 0).length;
  const heroes = state.units.filter((u) => u.side === "player" && u.hp > 0).length;
  ctx.fillText(heroes + " HEROES vs " + foes + " ENEMIES", 592, 141);
}

export function drawSidePanel(ctx, state, selected, forecast) {
  const x = 928, w = 336;
  panel(ctx, x, 106, w, 540);
  ctx.textAlign = "left";
  // Scale numbers, huge, never in a footer.
  const stats = [
    ["12", "BATTLES"], ["8", "CLASSES"], ["24", "SKILLS"],
    ["36", "RELICS"], ["3", "ENDINGS"],
  ];
  stats.forEach(([num, label], i) => {
    const sx = x + 18 + (i % 3) * 108, sy = 112 + Math.floor(i / 3) * 66;
    ctx.fillStyle = "#FFD94D";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText(num, sx, sy + 42);
    ctx.fillStyle = "#EFE3C2";
    ctx.font = "bold 14px Verdana, sans-serif";
    ctx.fillText(label, sx + 2, sy + 62);
  });
  // Morale meter with the vermilion banner.
  const morale = bannerMorale(state);
  const band = moraleBand(morale);
  ctx.fillStyle = "#EFE3C2";
  ctx.font = "bold 17px Verdana, sans-serif";
  ctx.fillText("⚑ BANNER MORALE", x + 18, 262);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath(); ctx.roundRect(x + 18, 270, w - 36, 26, 8); ctx.fill();
  ctx.fillStyle = band.color;
  ctx.beginPath(); ctx.roundRect(x + 18, 270, (w - 36) * morale / 100, 26, 8); ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 17px Verdana, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(morale + "/100 · " + band.label.replace("BANNER ", ""), x + w / 2, 289);
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFD94D";
  ctx.font = "bold 14.5px Verdana, sans-serif";
  wrapText(ctx, moraleForecastText(state), x + 18, 318, w - 36, 19);
  // Selected unit card.
  if (selected) {
    const cls = classById(selected.classId);
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.beginPath(); ctx.roundRect(x + 14, 344, w - 28, 122, 10); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 23px Georgia, serif";
    ctx.fillText(selected.name + " — " + cls.name, x + 26, 376);
    ctx.font = "bold 16px Verdana, sans-serif";
    ctx.fillStyle = "#BFE0FF";
    ctx.fillText("MOVE " + selected.move + " (blue)   RANGE " +
      rangeFromHill(state.battle, selected) + " (red)   ATK " + selected.atk, x + 26, 402);
    ctx.fillStyle = "#EFE3C2";
    ctx.font = "15px Verdana, sans-serif";
    wrapText(ctx, cls.skills.map((s) => s.name).join(" · "), x + 26, 426, w - 52, 19);
    if (forecast) {
      ctx.fillStyle = "#FFB3A7";
      ctx.font = "bold 15.5px Verdana, sans-serif";
      wrapText(ctx, forecast, x + 26, 448, w - 52, 19);
    }
  }
  // Terrain legend.
  ctx.fillStyle = "#FFD94D";
  ctx.font = "bold 15px Verdana, sans-serif";
  ctx.fillText("TERRAIN CHANGES THE PLAN", x + 18, 492);
  ctx.font = "bold 14.5px Verdana, sans-serif";
  terrainLegend().forEach(([letter, text], i) => {
    const ly = 516 + i * 21;
    ctx.fillStyle = { F: "#55703A", H: "#C8A96A", R: "#3E7E8C", S: "#EDE3C8", X: "#E86A1C", B: "#A97C50" }[letter];
    ctx.fillRect(x + 18, ly - 13, 18, 15);
    ctx.fillStyle = "#EFE3C2";
    ctx.fillText(text, x + 46, ly);
  });
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "", cy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy); line = word; cy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineHeight;
}

export function drawActionBar(ctx, state, buttons) {
  panel(ctx, 16, 664, 1248, 122);
  ctx.textAlign = "left";
  ctx.fillStyle = "#BFE0FF";
  ctx.font = "bold 19px Verdana, sans-serif";
  ctx.fillText("■ BLUE = MOVE", 34, 698);
  ctx.fillStyle = "#FFB3A7";
  ctx.fillText("■ RED = ATTACK RANGE", 220, 698);
  ctx.fillStyle = "#EFE3C2";
  ctx.font = "bold 16px Verdana, sans-serif";
  const last = state.log[state.log.length - 1] || "";
  wrapText(ctx, last, 34, 728, 560, 21);
  ctx.fillStyle = "#CFC0A0";
  ctx.font = "14.5px Verdana, sans-serif";
  ctx.fillText("Click unit → blue tile moves · red foe attacks · P push · Space end turn", 34, 754);
  ctx.fillText("Tab next hero · Arrows cursor · C campaign · R roster · D relics · M mute", 34, 776);
  buttons.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = "#FFD94D"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
    ctx.font = "bold 19px Verdana, sans-serif";
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 7);
    ctx.textAlign = "left";
  });
}

export function drawCampaignScreen(ctx, campaign) {
  ctx.fillStyle = PALETTE.parchment; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = "left";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("THE CAMPAIGN — 12 BATTLES", 44, 66);
  ctx.font = "bold 19px Verdana, sans-serif";
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fillText("⚑ The ninth banner marches bridge to harbour. Wounds and relics carry over.", 44, 98);
  // Winding road of 12 named battles.
  TWELVE_BATTLES.forEach((battle, i) => {
    const row = Math.floor(i / 4);
    const col = row % 2 === 0 ? i % 4 : 3 - (i % 4);
    const x = 60 + col * 300, y = 150 + row * 185;
    const done = battle.n < campaign.battle;
    const current = battle.n === campaign.battle;
    ctx.strokeStyle = "rgba(122,88,40,0.6)"; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
    if (i < 11) {
      const nRow = Math.floor((i + 1) / 4);
      const nCol = nRow % 2 === 0 ? (i + 1) % 4 : 3 - ((i + 1) % 4);
      ctx.beginPath(); ctx.moveTo(x + 30, y + 30);
      ctx.lineTo(60 + nCol * 300 + 30, 150 + nRow * 185 + 30);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x + 30, y + 30, 30, 0, Math.PI * 2);
    ctx.fillStyle = done ? "#55703A" : current ? PALETTE.vermilion : "#D9C491";
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText(done ? "✓" : String(battle.n), x + 30, y + 40);
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 19px Georgia, serif";
    wrapText(ctx, battle.name, x + 72, y + 22, 205, 22);
    ctx.font = "bold 13.5px Verdana, sans-serif";
    ctx.fillStyle = current ? PALETTE.vermilion : "#6B5836";
    wrapText(ctx, (current ? "▶ NOW · " : done ? "WON · " : "") + battle.objective,
      x + 72, y + 66, 205, 17);
    if (current) {
      ctx.fillStyle = PALETTE.vermilion;
      ctx.beginPath();
      ctx.moveTo(x + 30, y - 34); ctx.lineTo(x + 74, y - 24); ctx.lineTo(x + 30, y - 12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#FFD94D"; ctx.font = "bold 15px Georgia, serif";
      ctx.fillText("9", x + 42, y - 19);
    }
  });
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 20px Verdana, sans-serif";
  ctx.fillText("6 WON · MORALE " + campaign.morale + " · " + campaign.relics.length +
    " OF 36 RELICS · 3 ENDINGS · PRESS B FOR BATTLE", 44, 762);
}

export function drawRosterScreen(ctx, campaign) {
  ctx.fillStyle = PALETTE.parchment; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = "left";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("THE ROSTER REMEMBERS", 44, 66);
  ctx.font = "bold 19px Verdana, sans-serif";
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fillText("8 CLASSES · 24 SKILLS · wounds carry over · the fallen do not return", 44, 98);
  campaign.roster.forEach((hero, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 44 + col * 306, y = 126 + row * 196;
    const cls = classById(hero.classId);
    panel(ctx, x, y, 288, 178, hero.alive ? "rgba(36,28,18,0.95)" : "rgba(70,62,52,0.95)");
    ctx.beginPath(); ctx.arc(x + 42, y + 46, 28, 0, Math.PI * 2);
    ctx.fillStyle = cls.color; ctx.fill();
    ctx.fillStyle = cls.skin;
    ctx.beginPath(); ctx.arc(x + 42, y + 38, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(hero.alive ? hero.name : "✝ " + hero.name, x + 84, y + 42);
    ctx.font = "bold 15px Verdana, sans-serif";
    ctx.fillStyle = "#FFD94D";
    ctx.fillText(cls.name.toUpperCase() + " · " + hero.kills + " KILLS", x + 84, y + 66);
    // HP bar
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(x + 20, y + 88, 248, 18);
    ctx.fillStyle = hero.alive ? "#58B368" : "#555555";
    ctx.fillRect(x + 20, y + 88, 248 * Math.max(0, hero.hp / hero.maxHp), 18);
    ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 14px Verdana, sans-serif";
    ctx.fillText("HP " + hero.hp + "/" + hero.maxHp, x + 26, y + 102);
    ctx.fillStyle = hero.wound ? "#FFB3A7" : "#BFE0C8";
    ctx.font = "bold 15px Verdana, sans-serif";
    wrapText(ctx, hero.wound || "unwounded", x + 20, y + 128, 248, 18);
    ctx.fillStyle = "#EFE3C2"; ctx.font = "13.5px Verdana, sans-serif";
    wrapText(ctx, cls.skills.map((s) => s.name).join(" · "), x + 20, y + 150, 248, 17);
    if (!hero.alive) {
      ctx.strokeStyle = PALETTE.vermilion; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + 16, y + 160); ctx.lineTo(x + 272, y + 18); ctx.stroke();
    }
  });
  // Relics carried.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("RELICS CARRIED — choose 1 of 3 after every battle (36 in all)", 44, 556);
  campaign.relics.forEach((id, i) => {
    const relic = THIRTY_SIX_RELICS[id - 1];
    const x = 44 + i * 404, y = 576;
    panel(ctx, x, y, 388, 118, "rgba(122,88,40,0.96)");
    ctx.fillStyle = "#FFD94D"; ctx.font = "bold 22px Georgia, serif";
    ctx.fillText("◆ " + relic.name, x + 20, y + 40);
    ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 17px Verdana, sans-serif";
    wrapText(ctx, relic.text, x + 20, y + 72, 348, 22);
  });
  ctx.fillStyle = PALETTE.ink; ctx.font = "bold 19px Verdana, sans-serif";
  ctx.fillText("PRESS B FOR BATTLE · C CAMPAIGN", 44, 756);
}

export function drawVictoryScreen(ctx, campaign, ending) {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, "#F7D98B"); grad.addColorStop(0.55, "#EFE3C2"); grad.addColorStop(1, "#D9C491");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  // Dawn sun and the bridge silhouette.
  ctx.fillStyle = "#FFD94D";
  ctx.beginPath(); ctx.arc(640, 330, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3E7E8C"; ctx.fillRect(0, 560, 1280, 240);
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(60 + i * 180, 620 + (i % 3) * 46);
    ctx.quadraticCurveTo(120 + i * 180, 604 + (i % 3) * 46, 190 + i * 180, 620 + (i % 3) * 46);
    ctx.stroke();
  }
  ctx.fillStyle = "#5A4028"; ctx.fillRect(0, 520, 1280, 42);
  for (let i = 0; i < 12; i++) ctx.fillRect(40 + i * 108, 562, 20, 90);
  // The ninth banner, huge, vermilion, waving.
  ctx.strokeStyle = "#3B2A1C"; ctx.lineWidth = 12; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(640, 540); ctx.lineTo(640, 120); ctx.stroke();
  const wave = Math.sin(performance.now() / 380) * 10;
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.moveTo(640, 122);
  ctx.quadraticCurveTo(790, 104 + wave, 930, 146 + wave);
  ctx.quadraticCurveTo(790, 190 + wave, 640, 214);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7E1F16"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#FFD94D";
  ctx.font = "bold 76px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("9", 752, 196 + wave / 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 58px Georgia, serif";
  ctx.fillText("VICTORY — THE BRIDGE HOLDS", 640, 92);
  panel(ctx, 240, 596, 800, 168);
  ctx.fillStyle = "#FFD94D";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText(ending.title, 640, 644);
  ctx.fillStyle = "#EFE3C2";
  ctx.font = "bold 18px Verdana, sans-serif";
  const alive = campaign.roster.filter((h) => h.alive).length;
  ctx.fillText(alive + " OF 8 HEROES SURVIVE · MORALE " + campaign.morale +
    " · " + campaign.relics.length + " RELICS · 12 BATTLES", 640, 682);
  ctx.font = "16.5px Verdana, sans-serif";
  // Centre-wrap the ending text.
  const words = ending.text.split(" ");
  let line = "", ly = 714;
  for (const word of words) {
    if (ctx.measureText(line + " " + word).width > 720 && line) {
      ctx.fillText(line, 640, ly); line = word; ly += 24;
    } else line = line ? line + " " + word : word;
  }
  if (line) ctx.fillText(line, 640, ly);
  ctx.textAlign = "left";
}
