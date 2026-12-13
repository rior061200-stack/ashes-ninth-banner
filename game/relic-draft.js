// relic-draft.js — after every battle, choose 1 of 3 relics from the 36.
// Each relic changes a real rule (push distance, forest healing, morale),
// and the choice is drawn as three big cards the player picks with 1/2/3
// or a click. The draft is seeded, so a campaign replays identically.
import { PALETTE } from "./painted-renderer.js";
import { panel, wrapText } from "./hud-turn-order.js";
import { chooseOneOfThree, THIRTY_SIX_RELICS } from "./campaign.js";

export function draftRelics(campaign, rng) {
  return chooseOneOfThree(campaign, rng);
}

export function takeRelic(campaign, relic) {
  if (!campaign.relics.includes(relic.id)) campaign.relics.push(relic.id);
  if (relic.id === 7) { // Ninth Thread: banner-bearer +8 max HP
    const bearer = campaign.roster.find((h) => h.classId === "bearer");
    if (bearer) { bearer.maxHp += 8; bearer.hp += 8; }
  }
  if (relic.id === 34) { // Salt Ration: everyone +4 max HP
    for (const hero of campaign.roster) {
      if (hero.alive) { hero.maxHp += 4; hero.hp += 4; }
    }
  }
  if (relic.id === 14) campaign.morale = Math.max(campaign.morale, 70);
  if (relic.id === 27) campaign.morale = Math.max(campaign.morale, 90);
  return relic;
}

export function relicCardRects() {
  return [0, 1, 2].map((i) => ({ x: 64 + i * 404, y: 250, w: 380, h: 330 }));
}

export function drawRelicDraft(ctx, campaign, picks) {
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = "left";
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText("CHOOSE 1 OF 3 RELICS", 44, 78);
  ctx.fillStyle = PALETTE.vermilion;
  ctx.font = "bold 21px Verdana, sans-serif";
  ctx.fillText("36 relics in all · each one changes a rule · carried: " +
    campaign.relics.length + " · press 1, 2 or 3", 44, 116);
  const rects = relicCardRects();
  picks.forEach((relic, i) => {
    const r = rects[i];
    panel(ctx, r.x, r.y, r.w, r.h, i === 1 ? "rgba(122,31,22,0.97)" : "rgba(36,28,18,0.97)");
    // Big relic sigil: diamond, bell or banner by id band.
    const cx = r.x + r.w / 2, cy = r.y + 92;
    ctx.fillStyle = "#FFD94D";
    if (relic.id % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 52); ctx.lineTo(cx + 40, cy); ctx.lineTo(cx, cy + 52);
      ctx.lineTo(cx - 40, cy); ctx.closePath(); ctx.fill();
    } else if (relic.id % 3 === 1) {
      ctx.beginPath(); ctx.arc(cx, cy, 44, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - 52, cy, 104, 14);
      ctx.beginPath(); ctx.arc(cx, cy + 30, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = "#FFD94D"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(cx - 30, cy + 56); ctx.lineTo(cx - 30, cy - 56); ctx.stroke();
      ctx.fillStyle = PALETTE.vermilion;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 56); ctx.lineTo(cx + 58, cy - 38); ctx.lineTo(cx - 30, cy - 16);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#FFD94D";
    ctx.font = "bold 20px Verdana, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("PRESS " + (i + 1), cx, r.y + 196);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px Georgia, serif";
    wrapTextCentered(ctx, relic.name, cx, r.y + 238, r.w - 48, 34);
    ctx.fillStyle = "#EFE3C2";
    ctx.font = "bold 19px Verdana, sans-serif";
    wrapTextCentered(ctx, relic.text, cx, r.y + 292, r.w - 56, 25);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 20px Verdana, sans-serif";
  const owned = campaign.relics
    .map((id) => THIRTY_SIX_RELICS[id - 1].name).join(" · ");
  wrapText(ctx, "Already carried: " + owned, 44, 640, 1190, 27);
  ctx.fillText("The next battle starts the moment you choose.", 44, 740);
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "", cy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, cy); line = word; cy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, cy);
  return cy;
}
