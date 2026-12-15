import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Galette } from "./frames/galette";
import { Noel } from "./frames/noel";
import { Torche } from "./frames/torche";
import { Bougie } from "./frames/bougie";
import { Automne } from "./frames/automne";
import { FullCombo } from "./frames/fullcombo";
import { Artifice } from "./frames/artifice";
import { NouvelAn } from "./frames/nouvelan";
import { Koi } from "./frames/koi";
import { Osterbaum } from "./frames/osterbaum";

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
  epiphanie: Galette,
  chandeleur: Bougie,
  "saint-valentin": Koi,
  paques: Osterbaum,
  "fete-de-la-musique": FullCombo,
  "14-juillet": Artifice,
  halloween: Torche,
};
