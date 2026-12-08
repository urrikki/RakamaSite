export type Rarity = "MYTH" | "UR" | "SSR" | "SR" | "R" | "C";
export type CardKind = "normal" | "event" | "legacy";

export interface Card {
  uid: string;
  charId: number;
  name: string;
  anime: string;
  image: string;
  kind: CardKind;
  rarity: Rarity | null;
  rank: number | null;
  rankSource: "drop" | "migration";
  eventId: string | null;
  /** Cartes evenement : numero du pack dans la semaine (1 a 7) */
  evDay?: number | null;
  origin: string;
  obtainedAt: number | null;
  favorite: boolean;
  /** UR / MYTH : style de cadre choisi (null = gothique) */
  skin?: CardSkin | null;
  /** Recadrage choisi par le joueur : decalage en % de la fenetre et zoom */
  framing?: Framing | null;
}

export interface Framing {
  x: number;
  y: number;
  z: number;
}

export interface Me {
  id: string;
  name: string;
  points: number;
  nextPointInMs: number;
  pity: number;
  packsOpened: number;
  cardsPulled: number;
  showcase: string[];
  /** Packs offerts (anniversaire, Noel), ouverts avant de payer en points */
  freePacks?: number;
  /** Cadeaux a recuperer maintenant */
  gifts?: Gift[];
}

export interface Gift {
  key: string;
  kind: "birthday" | "noel";
  title: string;
  packs: number;
  myth: boolean;
  start: string;
}

export interface Rules {
  packCost: number;
  pointsPerDay: number;
  msPerPoint: number;
  pityThreshold: number;
  recycle: Partial<Record<Rarity, number>>;
  fusion: Partial<Record<Rarity, { count: number; result: Rarity }>>;
  grindEventPoints: number;
  maxPacksPerOpen: number;
  slotRates: Record<string, Record<string, number>>;
  passwordMin?: number;
}

export type QuizStatus = "none" | "playing" | "won" | "lost";

export interface QuizToday {
  status: QuizStatus;
  points: number;
  streak: number;
}

export interface FeedEntryData {
  id: number;
  userId: string;
  userName: string;
  type: "pull" | "fusion" | "event" | "bulk";
  at: number;
  card: Card;
  from?: string;
  count?: number;
  tally?: Partial<Record<Rarity, number>>;
}

/** « Depuis ta derniere visite » (renvoye seulement a l'ouverture du site) */
export interface Recap {
  since: number;
  awayMs: number;
  pointsEarned: number;
  others: FeedEntryData[];
  othersCount: number;
}

export interface DuelEntry {
  id: string;
  name: string;
  cards: number;
  unique: number;
  best: { rank: number; name: string } | null;
  top: number;
  quizStreak: number;
  quiz: QuizStatus;
  week: number;
}

export interface PackResult {
  type: "pack" | "bonus";
  bonusFrom?: Rarity;
  pity: boolean;
  cards: Card[];
}

export interface OpenResult {
  packs: PackResult[];
  fusions: { from: Rarity; count: number; card: Card }[];
  recycled: { rarity: Rarity; destroyed: number }[];
  user: Me;
}

export interface GameEventInfo {
  id: string;
  name: string;
  start: string;
  end: string;
  blurb: string;
  unlocked: number;
  available: number;
}

export const RARITY_ORDER: Rarity[] = ["MYTH", "UR", "SSR", "SR", "R", "C"];

export const RARITY_META: Record<Rarity, { label: string; stars: number; color: string; material: string }> = {
  MYTH: { label: "Mythique", stars: 6, color: "#ff2d55", material: "Écarlate" },
  UR: { label: "Ultra Rare", stars: 5, color: "#ffc93c", material: "Or" },
  SSR: { label: "Super Super Rare", stars: 4, color: "#b44cff", material: "Améthyste" },
  SR: { label: "Super Rare", stars: 3, color: "#2f9bff", material: "Saphir" },
  R: { label: "Rare", stars: 2, color: "#2ed47a", material: "Jade" },
  C: { label: "Commune", stars: 1, color: "#9aa3ad", material: "Ardoise" },
};

/** UR ou MYTH d'un perso du top 100 AniList : traitement « icone » special */
export function isIconCard(c: Card): boolean {
  return c.kind === "normal" && (c.rarity === "UR" || c.rarity === "MYTH") && !!c.rank && c.rank <= 100;
}

export function rarityRank(c: Card): number {
  if (c.kind === "normal" && c.rarity) return RARITY_ORDER.indexOf(c.rarity);
  return c.kind === "event" ? 6 : 7;
}

// ── Styles de cadre : les UR / MYTH se choisissent, les autres raretes gardent le cadre classique
export type CardSkin = "gothique" | "classique" | "mignon" | "neon" | "celeste";
export const CARD_SKINS: { id: CardSkin; label: string; blurb: string }[] = [
  { id: "gothique", label: "Gothique", blurb: "Niche de pierre sculptée, arc brisé et fleurons." },
  { id: "classique", label: "Classique", blurb: "Le cadre d’origine : plaque, gemme et étoiles." },
  { id: "mignon", label: "Mignon", blurb: "Biscuit pastel, nœud, cœurs et étoiles qui pétillent." },
  { id: "neon", label: "Néon", blurb: "Écran holographique, lignes de néon et interface de pilote." },
  { id: "celeste", label: "Céleste", blurb: "Ciel de nuit, constellations d’or et phases de lune." },
];

export const isSkinnable = (c: Card) => c.kind === "normal" && (c.rarity === "UR" || c.rarity === "MYTH");

/** Style de cadre affiche pour une carte normale : le classique pour toutes depuis le 2026-12-08
 *  (les styles gothique, mignon, neon et celeste sont devenus des cartes d'evenement) */
export function cardFace(_c: Card): CardSkin {
  return "classique";
}
