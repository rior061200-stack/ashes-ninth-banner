// painted-renderer.js — parchment-and-ink isometric board: textured
// terrain, big readable unit silhouettes, blue move tiles, red attack
// tiles, push arrows. One saturated accent: the vermilion banner.
import { TERRAIN, terrainLetter } from "./terrain.js";
import { classById } from "./eight-classes.js";

export const PALETTE = {
  parchment: "#EFE3C2", ink: "#2A2118", vermilion: "#C0392B",
  river: "#3E7E8C", forest: "#55703A", gold: "#D9A441",
  moveBlue: "#2E7FD9", attackRed: "#E23B2E", panel: "#241C12",
};

export const TILE_W = 92, TILE_H = 46;
export const ORIGIN = { x: 372, y: 184 };

export function isoToScreen(x, y) {
  return {
    sx: ORIGIN.x + (x - y) * (TILE_W / 2),
    sy: ORIGIN.y + (x + y) * (TILE_H / 2),
  };
}

export function screenToGrid(px, py) {
  const dx = (px - ORIGIN.x) / (TILE_W / 2);
  const dy = (py - ORIGIN.y) / (TILE_H / 2);
  const gx = Math.round((dx + dy) / 2);
  const gy = Math.round((dy - dx) / 2);
  return { x: gx, y: gy };
}

function diamond(ctx, sx, sy, fill, stroke, lift) {
  const w = TILE_W / 2, h = TILE_H / 2, y = sy - (lift || 0);
  ctx.beginPath();
  ctx.moveTo(sx, y - h); ctx.lineTo(sx + w, y); ctx.lineTo(sx, y + h); ctx.lineTo(sx - w, y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
}

function sideFaces(ctx, sx, sy, lift, color) {
  const w = TILE_W / 2, h = TILE_H / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(sx - w, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx, sy + h + lift);
  ctx.lineTo(sx - w, sy + lift); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sx + w, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx, sy + h + lift);
  ctx.lineTo(sx + w, sy + lift); ctx.closePath(); ctx.fill();
}

function drawTree(ctx, sx, sy, s) {
  ctx.fillStyle = "#5A4028";
  ctx.fillRect(sx - 2 * s, sy - 8 * s, 4 * s, 9 * s);
  ctx.fillStyle = "#3F6128";
  for (let i = 0; i < 3; i++) {
    const w = (15 - i * 3.5) * s, y = sy - (8 + i * 9) * s;
    ctx.beginPath();
    ctx.moveTo(sx - w, y); ctx.lineTo(sx + w, y); ctx.lineTo(sx, y - 15 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#6E9A48";
  ctx.beginPath();
  ctx.moveTo(sx, sy - 41 * s); ctx.lineTo(sx + 6 * s, sy - 24 * s); ctx.lineTo(sx, sy - 24 * s);
  ctx.closePath(); ctx.fill();
}

function drawFlame(ctx, sx, sy, s, t) {
  const flick = Math.sin(t / 160 + sx) * 3;
  ctx.fillStyle = "#A34E12";
  ctx.beginPath(); ctx.ellipse(sx, sy, 15 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#E86A1C";
  ctx.beginPath();
  ctx.moveTo(sx - 11 * s, sy); ctx.quadraticCurveTo(sx - 4 * s, sy - 22 * s, sx + flick, sy - 34 * s);
  ctx.quadraticCurveTo(sx + 9 * s, sy - 18 * s, sx + 11 * s, sy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#FFC94D";
  ctx.beginPath();
  ctx.moveTo(sx - 5 * s, sy); ctx.quadraticCurveTo(sx, sy - 16 * s, sx + flick * 0.5, sy - 22 * s);
  ctx.quadraticCurveTo(sx + 6 * s, sy - 10 * s, sx + 5 * s, sy); ctx.closePath(); ctx.fill();
}

export function drawTerrainTile(ctx, battle, x, y, t) {
  const letter = terrainLetter(battle, x, y);
  const terrain = TERRAIN[letter] || TERRAIN["."];
  const { sx, sy } = isoToScreen(x, y);
  const lift = letter === "H" ? 14 : letter === "W" ? 30 : 0;
  if (lift) sideFaces(ctx, sx, sy, lift, letter === "W" ? "#6B6357" : "#9A7B45");
  diamond(ctx, sx, sy, terrain.fill, terrain.edge, lift);
  const top = sy - lift;
  // Parchment grain: deterministic speckles.
  ctx.fillStyle = "rgba(90,64,32,0.16)";
  const seed = (x * 31 + y * 17) % 5;
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(sx - 18 + ((seed + i * 13) % 34), top - 6 + ((seed * 3 + i * 7) % 12), 3, 2);
  }
  if (letter === "F") {
    drawTree(ctx, sx - 16, top + 4, 0.85);
    drawTree(ctx, sx + 14, top + 8, 1.05);
    drawTree(ctx, sx + 2, top - 4, 0.7);
  } else if (letter === "H") {
    ctx.strokeStyle = "rgba(122,88,40,0.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx, top, 24, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, top, 13, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#7A5828";
    ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("+1 RANGE", sx, top + 20);
  } else if (letter === "R") {
    ctx.strokeStyle = "rgba(230,248,255,0.85)"; ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 26, top + i * 9);
      ctx.quadraticCurveTo(sx - 8, top + i * 9 - 6, sx + 6, top + i * 9);
      ctx.quadraticCurveTo(sx + 18, top + i * 9 + 5, sx + 28, top + i * 9 - 2);
      ctx.stroke();
    }
  } else if (letter === "S") {
    ctx.strokeStyle = "#8A6D3B"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sx, top + 6, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#C0392B";
    ctx.beginPath(); ctx.arc(sx, top - 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7A5828"; ctx.font = "bold 12px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("HEAL 6", sx, top + 20);
  } else if (letter === "X") {
    drawFlame(ctx, sx - 10, top + 6, 0.9, t);
    drawFlame(ctx, sx + 13, top + 9, 0.7, t + 90);
  } else if (letter === "B") {
    ctx.strokeStyle = "#7A5836"; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 30 + i * 4, top + i * 8);
      ctx.lineTo(sx + 30 + i * 4, top + i * 8 - 14);
      ctx.stroke();
    }
    ctx.strokeStyle = "#5A4028"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx - 34, top - 8); ctx.lineTo(sx + 34, top - 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx - 34, top + 14); ctx.lineTo(sx + 34, top - 4); ctx.stroke();
  } else if (letter === "W") {
    ctx.strokeStyle = "rgba(40,34,26,0.55)"; ctx.lineWidth = 2;
    ctx.strokeRect(sx - 22, top - 8, 44, 14);
    ctx.beginPath(); ctx.moveTo(sx, top - 8); ctx.lineTo(sx, top + 6); ctx.stroke();
  }
}

export function drawHighlights(ctx, moveTiles, attackTiles, selected, t) {
  // Red attack wash first, blue move tiles over it, red borders last:
  // both ranges stay readable where they overlap.
  for (const tile of attackTiles) {
    const { sx, sy } = isoToScreen(tile.x, tile.y);
    diamond(ctx, sx, sy, "rgba(226,59,46,0.26)", null, 0);
  }
  for (const tile of moveTiles) {
    const { sx, sy } = isoToScreen(tile.x, tile.y);
    diamond(ctx, sx, sy, "rgba(46,127,217,0.62)", "#BFE0FF", 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineWidth = 3;
  for (const tile of attackTiles) {
    const { sx, sy } = isoToScreen(tile.x, tile.y);
    diamond(ctx, sx, sy, null, "#E23B2E", 0);
  }
  if (selected) {
    const { sx, sy } = isoToScreen(selected.x, selected.y);
    const pulse = 3 + Math.sin(t / 220) * 2;
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(sx, sy + 8, 30 + pulse, 14 + pulse / 2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#FFD94D";
    const bob = Math.sin(t / 260) * 4;
    ctx.beginPath();
    ctx.moveTo(sx - 11, sy - 104 + bob); ctx.lineTo(sx + 11, sy - 104 + bob); ctx.lineTo(sx, sy - 88 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
  }
}

export function drawPushArrow(ctx, from, to) {
  const a = isoToScreen(from.x, from.y), b = isoToScreen(to.x, to.y);
  ctx.strokeStyle = "#FFD94D"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.sx, a.sy - 34); ctx.lineTo(b.sx, b.sy - 34); ctx.stroke();
  const ang = Math.atan2(b.sy - a.sy, b.sx - a.sx);
  ctx.fillStyle = "#FFD94D";
  ctx.beginPath();
  ctx.moveTo(b.sx + Math.cos(ang) * 16, b.sy - 34 + Math.sin(ang) * 16);
  ctx.lineTo(b.sx + Math.cos(ang + 2.5) * 15, b.sy - 34 + Math.sin(ang + 2.5) * 15);
  ctx.lineTo(b.sx + Math.cos(ang - 2.5) * 15, b.sy - 34 + Math.sin(ang - 2.5) * 15);
  ctx.closePath(); ctx.fill();
}

function drawWeapon(ctx, weapon, sx, sy, flip, color) {
  ctx.save();
  ctx.translate(sx, sy); ctx.scale(flip, 1);
  ctx.lineCap = "round";
  if (weapon === "sword") {
    ctx.strokeStyle = "#D8DEE6"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(38, -62); ctx.stroke();
    ctx.strokeStyle = "#7A5828"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(8, -28); ctx.lineTo(18, -38); ctx.stroke();
  } else if (weapon === "spear") {
    ctx.strokeStyle = "#7A4E2D"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(34, -78); ctx.stroke();
    ctx.fillStyle = "#D8DEE6";
    ctx.beginPath(); ctx.moveTo(34, -92); ctx.lineTo(40, -72); ctx.lineTo(28, -74); ctx.closePath(); ctx.fill();
  } else if (weapon === "bow") {
    ctx.strokeStyle = "#7A4E2D"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(24, -40, 27, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = "#F2E8CE"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(24 + 27 * Math.cos(-1.25), -40 + 27 * Math.sin(-1.25));
    ctx.lineTo(24 + 27 * Math.cos(1.25), -40 + 27 * Math.sin(1.25)); ctx.stroke();
    ctx.strokeStyle = "#D8DEE6"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(2, -40); ctx.lineTo(42, -40); ctx.stroke();
  } else if (weapon === "staff") {
    ctx.strokeStyle = "#7A4E2D"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(22, -76); ctx.stroke();
    ctx.fillStyle = "#FFD94D";
    ctx.beginPath(); ctx.arc(22, -82, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#B8860B"; ctx.lineWidth = 2; ctx.stroke();
  } else if (weapon === "shield") {
    ctx.fillStyle = "#3D4E6B";
    ctx.beginPath();
    ctx.moveTo(-6, -58); ctx.lineTo(28, -58); ctx.lineTo(28, -26);
    ctx.quadraticCurveTo(28, -6, 11, 2); ctx.quadraticCurveTo(-6, -6, -6, -26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#D9A441"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = "#D9A441";
    ctx.beginPath(); ctx.arc(11, -32, 7, 0, Math.PI * 2); ctx.fill();
  } else if (weapon === "knives") {
    ctx.strokeStyle = "#D8DEE6"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, -32); ctx.lineTo(34, -48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(-32, -14); ctx.stroke();
  } else if (weapon === "banner") {
    ctx.strokeStyle = "#5A4028"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(16, -104); ctx.stroke();
    const wave = Math.sin(performance.now() / 300) * 4;
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath();
    ctx.moveTo(16, -104);
    ctx.quadraticCurveTo(42, -100 + wave, 62, -92 + wave);
    ctx.quadraticCurveTo(42, -84 + wave, 16, -78);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#7E1F16"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#FFD94D";
    ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("9", 34, -86 + wave / 2);
  } else if (weapon === "firepot") {
    ctx.fillStyle = "#3B2A1C";
    ctx.beginPath(); ctx.ellipse(22, -34, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
    drawFlame(ctx, 22, -46, 0.55, performance.now());
  }
  ctx.restore();
}

export function drawUnit(ctx, unit, isActive, t) {
  const cls = classById(unit.classId);
  const { sx, sy } = isoToScreen(unit.x, unit.y);
  const lift = 0;
  const baseY = sy + 10 - lift;
  const flip = unit.side === "player" ? 1 : -1;
  const bob = Math.sin(t / 420 + unit.x * 2 + unit.y) * 1.6;
  // Ground ring: teal for heroes, vermilion for the enemy force.
  ctx.strokeStyle = unit.side === "player" ? "#1E7A74" : PALETTE.vermilion;
  ctx.lineWidth = isActive ? 5 : 3.5;
  ctx.beginPath(); ctx.ellipse(sx, baseY, 27, 12, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(42,33,24,0.28)";
  ctx.beginPath(); ctx.ellipse(sx, baseY + 2, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
  const bodyY = baseY + bob;
  // Legs and boots.
  ctx.strokeStyle = "#3B2A1C"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(sx - 4, bodyY - 26); ctx.lineTo(sx - 11, bodyY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 5, bodyY - 26); ctx.lineTo(sx + 13, bodyY - 2); ctx.stroke();
  // Torso: big class-coloured body with ink outline.
  ctx.fillStyle = unit.side === "enemy" ? "#5E3A34" : cls.color;
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sx - 16, bodyY - 24); ctx.lineTo(sx - 13, bodyY - 58);
  ctx.quadraticCurveTo(sx, bodyY - 66, sx + 13, bodyY - 58);
  ctx.lineTo(sx + 16, bodyY - 24); ctx.quadraticCurveTo(sx, bodyY - 18, sx - 16, bodyY - 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Belt and sash.
  ctx.fillStyle = unit.side === "player" ? "#FFD94D" : "#2A2118";
  ctx.fillRect(sx - 14, bodyY - 34, 28, 6);
  // Arms.
  ctx.strokeStyle = cls.skin; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(sx + flip * 11, bodyY - 52); ctx.lineTo(sx + flip * 22, bodyY - 36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - flip * 11, bodyY - 52); ctx.lineTo(sx - flip * 19, bodyY - 38); ctx.stroke();
  drawWeapon(ctx, cls.weapon, sx, bodyY, flip, cls.color);
  // Head with hair / helm.
  ctx.fillStyle = cls.skin;
  ctx.beginPath(); ctx.arc(sx, bodyY - 72, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = unit.side === "enemy" ? "#2A2118" : "#4A2F1B";
  ctx.beginPath(); ctx.arc(sx, bodyY - 77, 13, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillRect(sx - 13, bodyY - 80, 26, 5);
  // Eyes toward the foe.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(sx + flip * 5, bodyY - 71, 1.9, 0, Math.PI * 2); ctx.fill();
  // HP bar + number, always readable.
  const frac = Math.max(0, unit.hp / unit.maxHp);
  const barY = bodyY - 100;
  ctx.fillStyle = "rgba(20,14,8,0.82)";
  ctx.fillRect(sx - 27, barY - 3, 54, 15);
  ctx.fillStyle = frac > 0.5 ? "#58B368" : frac > 0.25 ? "#E8A13A" : "#E23B2E";
  ctx.fillRect(sx - 25, barY - 1, 50 * frac, 11);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 11px Verdana, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(unit.hp + "/" + unit.maxHp, sx, barY + 9);
  // Name for heroes and bosses.
  if (unit.side === "player" || unit.boss) {
    ctx.font = "bold 14px Verdana, sans-serif";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(239,227,194,0.92)";
    ctx.strokeText(unit.name, sx, baseY + 26);
    ctx.fillStyle = unit.boss ? PALETTE.vermilion : PALETTE.ink;
    ctx.fillText(unit.name, sx, baseY + 26);
  }
}
