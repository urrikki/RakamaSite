import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Quinte } from "./frames/quinte";
import { Noel } from "./frames/noel";
import { Torche } from "./frames/torche";
import { CoupSpecial } from "./frames/coupspecial";
import { Automne } from "./frames/automne";
import { Puissance } from "./frames/puissance";
import { Clap } from "./frames/clap";
import { NouvelAn } from "./frames/nouvelan";
import { Koi } from "./frames/koi";
import { LapinChoco } from "./frames/lapinchoco";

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
  epiphanie: Quinte,
  chandeleur: CoupSpecial,
  "saint-valentin": Koi,
  paques: LapinChoco,
  "fete-de-la-musique": Puissance,
  "14-juillet": Clap,
  halloween: Torche,
};
