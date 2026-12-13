// campaign.js — 36 relics (choose 1 of 3 between battles), wounds and
// permadeath the roster remembers, and 3 endings decided by who survives
// and whether the ninth banner still flies.
export const THIRTY_SIX_RELICS = [
  ["Bridge Nail", "Push travels 1 extra tile"],
  ["River Ledger", "River costs 1 move, not 3"],
  ["Ashen Standard", "Morale never drops when a captain falls"],
  ["Hill Bell", "Hill range bonus is +2"],
  ["Forest Chapel", "Forest also heals 3"],
  ["Ember Gloves", "Your units take no fire damage"],
  ["Ninth Thread", "Banner-Bearer +8 max HP"],
  ["Spear of the Ford", "Spear range +1"],
  ["Bow of Low Bells", "Archer damage +3 from hills"],
  ["Mender's Cup", "Heals also cure a wound"],
  ["Shield of Tolls", "Shield units cannot be pushed"],
  ["Shade's Second Knife", "Backstab +4 more"],
  ["Salt Crane Hook", "Push can pull instead"],
  ["Granary Key", "Start each battle at morale 70"],
  ["Millstone Charm", "Push into wall deals 8"],
  ["Bell-Keeper's Rope", "Escorted units +2 move"],
  ["Orchard Net", "Forest cover is −5 damage"],
  ["Causeway Boots", "Fire costs 1 move"],
  ["Standard Polish", "Morale gains are +50%"],
  ["Warlord's Coin", "Enemies drop 20 coin"],
  ["Harbour Lantern", "See enemy ranges always"],
  ["Toll Receipt", "First hit each battle is free"],
  ["Stair Stone", "Units on hills cannot be pushed"],
  ["Shrine Candle", "Shrine heals 12"],
  ["Broken Cart Axle", "Charge: +4 after moving 3+"],
  ["Eight Knots", "One fallen hero returns, wounded"],
  ["Dawn Ribbon", "Final battle: morale starts at 90"],
  ["Cinder Map", "Fire never spreads toward you"],
  ["Gate Hinge", "Walls cost 3 move, not blocked"],
  ["Spear Orchard Seed", "Plant forest on plain, 1/battle"],
  ["Crane Feather", "Shade move +2"],
  ["Banner Patch", "Wounds heal between battles"],
  ["Captain's Whistle", "Turn order: heroes win ties"],
  ["Salt Ration", "+4 max HP for every hero"],
  ["Ember Seed", "Ember Pot burns 3 turns"],
  ["The Ninth Name", "Ending: the banner is remembered"],
].map(([name, text], i) => ({ id: i + 1, name, text }));

export const RELIC_COUNT = THIRTY_SIX_RELICS.length;

export function chooseOneOfThree(campaign, rng) {
  const pool = THIRTY_SIX_RELICS.filter((r) => !campaign.relics.includes(r.id));
  const picks = [];
  const copy = [...pool];
  while (picks.length < 3 && copy.length) {
    const idx = Math.floor(rng() * copy.length);
    picks.push(copy.splice(idx, 1)[0]);
  }
  return picks;
}

export function newCampaign() {
  return {
    battle: 1, morale: 62, relics: [1, 4, 19], coin: 140,
    roster: [
      { name: "Sari", classId: "bearer", hp: 22, maxHp: 22, wound: "", alive: true, kills: 9 },
      { name: "Bimo", classId: "blade", hp: 19, maxHp: 26, wound: "scarred arm · move −1", alive: true, kills: 12 },
      { name: "Tari", classId: "archer", hp: 18, maxHp: 18, wound: "", alive: true, kills: 14 },
      { name: "Damar", classId: "shield", hp: 27, maxHp: 34, wound: "cracked rib · max HP −4", alive: true, kills: 6 },
      { name: "Laras", classId: "mender", hp: 18, maxHp: 18, wound: "", alive: true, kills: 2 },
      { name: "Wira", classId: "spear", hp: 24, maxHp: 24, wound: "", alive: true, kills: 10 },
      { name: "Nila", classId: "shade", hp: 0, maxHp: 19, wound: "fell at Seven Bridge", alive: false, kills: 11 },
      { name: "Agni", classId: "ember", hp: 15, maxHp: 19, wound: "burned hand · atk −1", alive: true, kills: 8 },
    ],
    fallen: ["Nila"], battlesWon: 6,
  };
}

export function applyWoundsAfterBattle(campaign, units) {
  for (const hero of campaign.roster) {
    const unit = units.find((u) => u.name === hero.name);
    if (!unit) continue;
    if (unit.hp <= 0) {
      hero.alive = false; hero.hp = 0;
      hero.wound = "fell in battle " + campaign.battle;
      if (!campaign.fallen.includes(hero.name)) campaign.fallen.push(hero.name);
    } else {
      hero.hp = unit.hp;
      if (unit.hp < unit.maxHp * 0.4 && !hero.wound) {
        hero.wound = "deep wound · max HP −3";
        hero.maxHp = Math.max(10, hero.maxHp - 3);
      }
    }
    hero.kills += unit.kills || 0;
  }
  return campaign;
}

export const THREE_ENDINGS = [
  { id: "banner-flies", title: "ENDING I — THE BANNER FLIES",
    text: "Sari plants the ninth banner on Seven Bridge at dawn. "
      + "The eight empty standards are carried home, and the town "
      + "learns the names of everyone who stayed." },
  { id: "banner-remembered", title: "ENDING II — THE BANNER IS REMEMBERED",
    text: "The cloth burns, but the roster survives. Every wound is "
      + "read aloud each spring, and no one in the harbour ever "
      + "calls the ninth banner lost again." },
  { id: "ashes", title: "ENDING III — ASHES",
    text: "The bridge falls silent. Nine standards lean against a "
      + "wall, and the river keeps the only list of who held it." },
];

export function endingForBanner(campaign) {
  const alive = campaign.roster.filter((h) => h.alive).length;
  const bearerAlive = campaign.roster.some((h) => h.classId === "bearer" && h.alive);
  if (bearerAlive && alive >= 5) return THREE_ENDINGS[0];
  if (alive >= 3) return THREE_ENDINGS[1];
  return THREE_ENDINGS[2];
}

export function saveCampaign(campaign) {
  try { localStorage.setItem("ninth-banner", JSON.stringify(campaign)); } catch (e) { /* offline */ }
}

export function loadCampaign() {
  try {
    const raw = localStorage.getItem("ninth-banner");
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fresh start */ }
  return null;
}
