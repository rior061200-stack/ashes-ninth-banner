// eight-classes.js — 8 unit classes, each with 3 named skills: 24 skills.
// Silhouette first: sword, spear, bow, staff, shield, twin knives, banner
// pole and fire pot read at a glance on the isometric grid.
export const EIGHT_CLASSES = [
  { id: "blade", name: "Blade", weapon: "sword", hp: 26, move: 4, range: 1, atk: 9,
    speed: 7, color: "#2E6E6A", skin: "#E8B98A", role: "front line",
    skills: [
      { name: "Shove", kind: "push", power: 2, text: "Push 1 tile. River or fire does the rest." },
      { name: "Riposte", kind: "counter", power: 5, text: "Strike back when hit in melee." },
      { name: "Banner Guard", kind: "guard", power: 3, text: "Take 3 less damage beside the banner." } ] },
  { id: "spear", name: "Spear", weapon: "spear", hp: 24, move: 4, range: 2, atk: 8,
    speed: 6, color: "#7A4E2D", skin: "#C98A5E", role: "reach fighter",
    skills: [
      { name: "Long Thrust", kind: "strike", power: 4, text: "+4 damage at range 2." },
      { name: "Brace", kind: "guard", power: 4, text: "Chargers take 4 damage first." },
      { name: "Sweep", kind: "push", power: 1, text: "Push every adjacent foe 1 tile." } ] },
  { id: "archer", name: "Archer", weapon: "bow", hp: 18, move: 4, range: 3, atk: 8,
    speed: 8, color: "#4E7A3A", skin: "#E8B98A", role: "high-ground bow",
    skills: [
      { name: "Hill Shot", kind: "strike", power: 4, text: "From a hill: +1 range, +4 damage." },
      { name: "Pinning Arrow", kind: "slow", power: 2, text: "Target loses 2 move next turn." },
      { name: "Volley", kind: "area", power: 5, text: "5 damage to a tile and its neighbours." } ] },
  { id: "mender", name: "Mender", weapon: "staff", hp: 18, move: 4, range: 2, atk: 5,
    speed: 6, color: "#EDE3C8", skin: "#8A5A3B", role: "healer",
    skills: [
      { name: "Mend", kind: "heal", power: 10, text: "Heal an ally 10. Morale rises." },
      { name: "Bell Ward", kind: "guard", power: 5, text: "Ally gains a 5-point ward." },
      { name: "Wake", kind: "morale", power: 12, text: "Morale +12. Next ally acts sooner." } ] },
  { id: "shield", name: "Shield", weapon: "shield", hp: 34, move: 3, range: 1, atk: 7,
    speed: 4, color: "#3D4E6B", skin: "#C98A5E", role: "wall that walks",
    skills: [
      { name: "Shield Bash", kind: "push", power: 3, text: "Push 1 tile and deal 3." },
      { name: "Hold the Line", kind: "guard", power: 6, text: "Adjacent allies take 3 less." },
      { name: "Anchor", kind: "guard", power: 8, text: "Cannot be pushed this turn." } ] },
  { id: "shade", name: "Shade", weapon: "knives", hp: 19, move: 6, range: 1, atk: 10,
    speed: 10, color: "#2B2B33", skin: "#E8B98A", role: "flanker",
    skills: [
      { name: "Backstab", kind: "strike", power: 6, text: "+6 from behind or from forest." },
      { name: "Slip Away", kind: "move", power: 3, text: "Move 3 after attacking." },
      { name: "Cut the Standard", kind: "morale", power: 15, text: "Enemy morale falls 15." } ] },
  { id: "bearer", name: "Banner-Bearer", weapon: "banner", hp: 22, move: 4, range: 1,
    atk: 6, speed: 5, color: "#C0392B", skin: "#8A5A3B", role: "the ninth banner",
    skills: [
      { name: "Raise the Cloth", kind: "morale", power: 15, text: "Morale +15, allies +1 move." },
      { name: "Last Stand", kind: "guard", power: 6, text: "Below half HP: +6 damage." },
      { name: "Call the Ninth", kind: "move", power: 2, text: "Every ally may move 2 now." } ] },
  { id: "ember", name: "Ember-Keeper", weapon: "firepot", hp: 19, move: 4, range: 2,
    atk: 9, speed: 6, color: "#D97B29", skin: "#E8B98A", role: "fire and shove",
    skills: [
      { name: "Ember Pot", kind: "area", power: 7, text: "Set a tile burning for 2 turns." },
      { name: "Smoke Step", kind: "move", power: 3, text: "Vanish 3 tiles through smoke." },
      { name: "Kindle", kind: "strike", power: 5, text: "Burning foes take +5." } ] },
];

export const TWENTY_FOUR_SKILLS = EIGHT_CLASSES.flatMap((c) =>
  c.skills.map((s) => ({ classId: c.id, className: c.name, ...s })));

export const CLASS_COUNT = EIGHT_CLASSES.length;
export const SKILL_COUNT = TWENTY_FOUR_SKILLS.length;

export const ENEMY_KINDS = {
  spear:   { name: "Ash Spear",   classId: "spear",  hp: 20, atk: 7,  move: 4, range: 2, speed: 6 },
  archer:  { name: "Ash Archer",  classId: "archer", hp: 15, atk: 7,  move: 4, range: 3, speed: 8 },
  raider:  { name: "Bridge Raider", classId: "blade", hp: 21, atk: 8, move: 5, range: 1, speed: 7 },
  captain: { name: "Ash Captain", classId: "shield", hp: 32, atk: 10, move: 4, range: 1, speed: 5, boss: true },
  warlord: { name: "The Warlord", classId: "bearer", hp: 42, atk: 12, move: 4, range: 2, speed: 6, boss: true },
};

export function classById(id) {
  return EIGHT_CLASSES.find((c) => c.id === id) || EIGHT_CLASSES[0];
}

export const HERO_NAMES = [
  { name: "Sari", classId: "bearer" },
  { name: "Bimo", classId: "blade" },
  { name: "Tari", classId: "archer" },
  { name: "Damar", classId: "shield" },
  { name: "Laras", classId: "mender" },
  { name: "Wira", classId: "spear" },
  { name: "Nila", classId: "shade" },
  { name: "Agni", classId: "ember" },
];
