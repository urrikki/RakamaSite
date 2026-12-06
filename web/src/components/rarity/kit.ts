import type { Card as CardT } from "../../types";
import { RARITY_META, isIconCard } from "../../types";

// Outils communs aux styles de cadre au choix des UR / MYTH (repere 220 x 307).

export type RTier = "UR" | "MYTH";
export const R_TIERS: RTier[] = ["UR", "MYTH"];

export function tierInfo(card: CardT) {
  const tier: RTier = card.rarity === "MYTH" ? "MYTH" : "UR";
  return { tier, stars: RARITY_META[tier].stars, label: RARITY_META[tier].label, icon: isIconCard(card) };
}

/** Coeur centre sur (0, 0), environ 10 x 8 unites */
export const HEART = "M0 3.6 C-6.2 -0.8 -4.4 -6.4 0 -3 C4.4 -6.4 6.2 -0.8 0 3.6 Z";
/** Eclat a 4 branches centre sur (0, 0), rayon 5 */
export const SPARKLE = "M0 -5 Q1 -1 5 0 Q1 1 0 5 Q-1 1 -5 0 Q-1 -1 0 -5 Z";
