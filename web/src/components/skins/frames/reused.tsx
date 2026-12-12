import type { Card as CardT, Rarity } from "../../../types";
import { Celeste } from "../../rarity/celeste";

// ─────────────────────────────────────────────────────────────
// Depuis le 2026-12-08, les cartes de base gardent toutes le cadre classique.
// Les anciens styles au choix des UR / MYTH (notes 5/5 pour gothique et
// celeste) deviennent des semaines d'evenement, avec leurs couleurs d'origine :
//   vitrail -> Gothique : voir frames/gothique.tsx
//   origami -> Mignon : voir frames/chatnuage.tsx
//   neon    -> Neon : voir frames/neon.tsx
//   atlas   -> Celeste (palette nuit bleue et or)
// La pastille de rarete montre le jour de la semaine (J1 a J7).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const as = (card: CardT, rarity: Rarity): CardT => ({ ...card, rarity });

export function EvCeleste({ card, day }: P) {
  return <Celeste card={as(card, "UR")} day={day} />;
}
