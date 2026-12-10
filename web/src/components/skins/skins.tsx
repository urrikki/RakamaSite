import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Vaporwave } from "./frames/vaporwave";
import { Orient } from "./frames/orient";
import { Azteque } from "./frames/azteque";
import { Venise } from "./frames/venise";
import { Aurore } from "./frames/aurore";
import { Alchimie } from "./frames/alchimie";
import { Chine } from "./frames/chine";
import { Arabesque } from "./frames/arabesque";
import { Ruche } from "./frames/ruche";
import { Viking } from "./frames/viking";
import { Echiquier } from "./frames/echiquier";
import { Byzance } from "./frames/byzance";
import { Miroir } from "./frames/miroir";
import { Forge } from "./frames/forge";
import { Horlogerie } from "./frames/horlogerie";
import { Casino } from "./frames/casino";
import { Station } from "./frames/station";
import { Tempete } from "./frames/tempete";
import { Egypte } from "./frames/egypte";
import { Montgolfiere } from "./frames/montgolfiere";
import { Sablier } from "./frames/sablier";
import { Robot } from "./frames/robot";
import { Nacre } from "./frames/nacre";
import { Jukebox } from "./frames/jukebox";
import { Joaillerie } from "./frames/joaillerie";
import { Enluminure } from "./frames/enluminure";
import { Volcan } from "./frames/volcan";
import { TresorMap } from "./frames/tresormap";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Steampunk } from "./frames/steampunk";
import { ArtNouveau } from "./frames/artnouveau";
import { CielDePapier } from "./frames/cieldepapier";
import { FilmNoir } from "./frames/filmnoir";
import { Planche } from "./frames/planche";
import { Grimoire } from "./frames/grimoire";
import { Glace } from "./frames/glace";
import { Laque } from "./frames/laque";
import { Cathedrale, EvCeleste, EvMignon, EvNeon } from "./frames/reused";
import "./skins.css";

// ─────────────────────────────────────────────────────────────
// Skins a concept des cartes evenement : une idee par semaine, une carte
// structurellement differente (comme les Archives en ecran cathodique).
// Toutes les tailles sont en em (1em = largeur de la carte / 22).
// `day` = numero du pack dans la semaine (1 a 7) : chaque skin le montre a sa facon.
// ─────────────────────────────────────────────────────────────

export type SkinProps = { card: CardT; day: number; seed: number };



// ── 1. Grimoire : voir frames/grimoire.tsx
// ── 2. Palais de glace : voir frames/glace.tsx
// ── 3. Vaporwave : voir frames/vaporwave.tsx

// ── 4. Laque japonaise : voir frames/laque.tsx
// ── 5. Planche de manga : voir frames/planche.tsx
// ── 6. Neon : voir frames/reused.tsx (ancien style des UR / MYTH)
// ── 7. Film noir : voir frames/filmnoir.tsx
// ── 8. Ciel de papier : voir frames/cieldepapier.tsx
// ── 9. ArtNouveau : voir frames/artnouveau.tsx
// ── 10. Steampunk : voir frames/steampunk.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/tresormap.tsx
// ── 14. Volcan : voir frames/volcan.tsx
// ── 15. Enluminure : voir frames/enluminure.tsx
// ── 16. Joaillerie : voir frames/joaillerie.tsx
// ── 17. Jukebox : voir frames/jukebox.tsx
// ── 18. Nacre : voir frames/nacre.tsx
// ── 19. Robot : voir frames/robot.tsx
// ── 20. Sablier : voir frames/sablier.tsx
// ── 21. Montgolfiere : voir frames/montgolfiere.tsx
// ── 22. Celeste : voir frames/reused.tsx (ancien style des UR / MYTH)
// ── 23. Egypte : voir frames/egypte.tsx
// ── 24. Tempete : voir frames/tempete.tsx
// ── 25. Station : voir frames/station.tsx
// ── 26. Casino : voir frames/casino.tsx
// ── 27. Horlogerie : voir frames/horlogerie.tsx
// ── 28. Forge : voir frames/forge.tsx
// ── 29. Miroir : voir frames/miroir.tsx
// ── 30. Byzance : voir frames/byzance.tsx
// ── 31. Echiquier : voir frames/echiquier.tsx
// ── 32. Viking : voir frames/viking.tsx
// ── 33. Ruche : voir frames/ruche.tsx
// ── 34. Arabesque : voir frames/arabesque.tsx
// ── 35. Chine : voir frames/chine.tsx
// ── 36. Alchimie : voir frames/alchimie.tsx
// ── 37. Cathedrale : voir frames/reused.tsx (ancien style gothique)
// ── 38. Aurore : voir frames/aurore.tsx
// ── 39. Mignon : voir frames/reused.tsx (ancien style des UR / MYTH)
// ── 40. Venise : voir frames/venise.tsx
// ── 41. Azteque : voir frames/azteque.tsx
// ── 42. Orient : voir frames/orient.tsx
export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Grimoire,
  givre: Glace,
  pixel: Vaporwave,
  estampe: Laque,
  ticket: Planche,
  neon: EvNeon,
  manga: FilmNoir,
  pellicule: CielDePapier,
  tarot: ArtNouveau,
  blueprint: Steampunk,
  aquarelle: Serre,
  versus: Arene,
  timbre: TresorMap,
  thermique: Volcan,
  journal: Enluminure,
  kintsugi: Joaillerie,
  comics: Jukebox,
  hublot: Nacre,
  bureau: Robot,
  wanted: Sablier,
  vinyle: Montgolfiere,
  atlas: EvCeleste,
  cahier: Egypte,
  synthwave: Tempete,
  passeport: Station,
  "carte-a-jouer": Casino,
  radio: Horlogerie,
  graffiti: Forge,
  photomaton: Miroir,
  riso: Byzance,
  rpg: Echiquier,
  cassette: Viking,
  tableau: Ruche,
  metro: Arabesque,
  encre: Chine,
  fiche: Alchimie,
  vitrail: Cathedrale,
  azulejo: Aurore,
  origami: EvMignon,
  billet: Venise,
  broderie: Azteque,
  "annees-folles": Orient,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
