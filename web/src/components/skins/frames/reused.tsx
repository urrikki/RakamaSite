import type { Card as CardT, Rarity } from "../../../types";
import { GothicFace } from "../../Card";
import { Mignon } from "../../rarity/mignon";
import { Neon } from "../../rarity/neon";
import { Celeste } from "../../rarity/celeste";

// ─────────────────────────────────────────────────────────────
// Depuis le 2026-12-08, les cartes de base gardent toutes le cadre classique.
// Les anciens styles au choix des UR / MYTH (notes 5/5 pour gothique et
// celeste) deviennent des semaines d'evenement, avec leurs couleurs d'origine :
//   vitrail -> Gothique (niche gothique en fer noirci, amethyste et argent)
//   origami -> Mignon (palette fraise et lilas)
//   neon    -> Neon (palette cyan et or)
//   atlas   -> Celeste (palette nuit bleue et or)
// La pastille de rarete montre le jour de la semaine (J1 a J7).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const as = (card: CardT, rarity: Rarity): CardT => ({ ...card, rarity });

export function Cathedrale({ card, day }: P) {
  return (
    <div className="sk sk-cath">
      <GothicFace card={as(card, "MYTH")} day={day} tier="NOIR" />
    </div>
  );
}

export function EvMignon({ card, day }: P) {
  return <Mignon card={as(card, "MYTH")} day={day} />;
}

export function EvNeon({ card, day }: P) {
  return <Neon card={as(card, "UR")} day={day} />;
}

export function EvCeleste({ card, day }: P) {
  return <Celeste card={as(card, "UR")} day={day} />;
}
