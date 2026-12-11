import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Tresor } from "./frames/tresor";
import { Noel } from "./frames/noel";
import { Halloween } from "./frames/halloween";
import { ClairObscur } from "./frames/clairobscur";
import { Automne } from "./frames/automne";
import { Concert } from "./frames/concert";
import { Patrouille } from "./frames/patrouille";
import { NouvelAn } from "./frames/nouvelan";
import { Valentin } from "./frames/valentin";
import { Eclosion } from "./frames/eclosion";

// ─────────────────────────────────────────────────────────────
// Cartes des fetes populaires : une composition propre a chacune (voir
// frames/). Les degrades et symboles de chaque carte sont montes une fois
// dans SkinFilters.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export const HOLIDAY_SKINS: Record<string, (p: P) => ReactElement> = {
  thanksgiving: Automne,
  noel: Noel,
  "nouvel-an": NouvelAn,
  epiphanie: Tresor,
  chandeleur: ClairObscur,
  "saint-valentin": Valentin,
  paques: Eclosion,
  "fete-de-la-musique": Concert,
  "14-juillet": Patrouille,
  halloween: Halloween,
};
