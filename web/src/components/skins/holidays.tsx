import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Galette } from "./frames/galette";
import { Avent } from "./frames/avent";
import { Torche } from "./frames/torche";
import { ClairObscur } from "./frames/clairobscur";
import { Automne } from "./frames/automne";
import { Karaoke } from "./frames/karaoke";
import { Bastille } from "./frames/bastille";
import { NouvelAn } from "./frames/nouvelan";
import { Koi } from "./frames/koi";
import { Eclosion } from "./frames/eclosion";

// ─────────────────────────────────────────────────────────────
// Cartes des fetes populaires : une composition propre a chacune (voir
// frames/). Les degrades et symboles de chaque carte sont montes une fois
// dans SkinFilters.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export const HOLIDAY_SKINS: Record<string, (p: P) => ReactElement> = {
  thanksgiving: Automne,
  noel: Avent,
  "nouvel-an": NouvelAn,
  epiphanie: Galette,
  chandeleur: ClairObscur,
  "saint-valentin": Koi,
  paques: Eclosion,
  "fete-de-la-musique": Karaoke,
  "14-juillet": Bastille,
  halloween: Torche,
};
