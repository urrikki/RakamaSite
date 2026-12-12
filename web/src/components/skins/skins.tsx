import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Vaporwave } from "./frames/vaporwave";
import { Lalique } from "./frames/lalique";
import { Croix } from "./frames/croix";
import { Billet } from "./frames/billet";
import { Ambre } from "./frames/ambre";
import { Impression } from "./frames/impression";
import { Encre } from "./frames/encre";
import { MiroirDeau } from "./frames/miroirdeau";
import { TableauNoir } from "./frames/tableaunoir";
import { Fanzine } from "./frames/fanzine";
import { Matsuri } from "./frames/matsuri";
import { Lucioles } from "./frames/lucioles";
import { Filantes } from "./frames/filantes";
import { Pochoir } from "./frames/pochoir";
import { Jetable } from "./frames/jetable";
import { Plage } from "./frames/plage";
import { Daguerreotype } from "./frames/daguerreotype";
import { Orage } from "./frames/orage";
import { Mirage } from "./frames/mirage";
import { Bulles } from "./frames/bulles";
import { PoseLongue } from "./frames/poselongue";
import { Glitch } from "./frames/glitch";
import { GrandBleu } from "./frames/grandbleu";
import { Genga } from "./frames/genga";
import { Holi } from "./frames/holi";
import { Magazine } from "./frames/magazine";
import { Thermique } from "./frames/thermique";
import { Topo } from "./frames/topo";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Steampunk } from "./frames/steampunk";
import { ArtNouveau } from "./frames/artnouveau";
import { Riso } from "./frames/riso";
import { FilmNoir } from "./frames/filmnoir";
import { Planche } from "./frames/planche";
import { Grimoire } from "./frames/grimoire";
import { Glace } from "./frames/glace";
import { Laque } from "./frames/laque";
import { EvCeleste } from "./frames/reused";
import { NeonVille } from "./frames/neon";
import { ChatNuage } from "./frames/chatnuage";
import { Gothique } from "./frames/gothique";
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
// ── 8. Risographie : voir frames/riso.tsx
// ── 9. ArtNouveau : voir frames/artnouveau.tsx
// ── 10. Steampunk : voir frames/steampunk.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/topo.tsx
// ── 14. Volcan : voir frames/thermique.tsx
// ── 15. Enluminure : voir frames/magazine.tsx
// ── 16. Joaillerie : voir frames/holi.tsx
// ── 17. Jukebox : voir frames/genga.tsx
// ── 18. Nacre : voir frames/grandbleu.tsx
// ── 19. Robot : voir frames/glitch.tsx
// ── 20. Sablier : voir frames/poselongue.tsx
// ── 21. Montgolfiere : voir frames/bulles.tsx
// ── 22. Celeste : voir frames/reused.tsx (ancien style des UR / MYTH)
// ── 23. Egypte : voir frames/mirage.tsx
// ── 24. Tempete : voir frames/orage.tsx
// ── 25. Station : voir frames/daguerreotype.tsx
// ── 26. Casino : voir frames/plage.tsx
// ── 27. Horlogerie : voir frames/jetable.tsx
// ── 28. Forge : voir frames/pochoir.tsx
// ── 29. Miroir : voir frames/filantes.tsx
// ── 30. Byzance : voir frames/lucioles.tsx
// ── 31. Echiquier : voir frames/matsuri.tsx
// ── 32. Viking : voir frames/fanzine.tsx
// ── 33. Ruche : voir frames/tableaunoir.tsx
// ── 34. Arabesque : voir frames/miroirdeau.tsx
// ── 35. Chine : voir frames/encre.tsx
// ── 36. Alchimie : voir frames/impression.tsx
// ── 37. Gothique : voir frames/gothique.tsx
// ── 38. Aurore : voir frames/ambre.tsx
// ── 39. Mignon : voir frames/chatnuage.tsx
// ── 40. Venise : voir frames/billet.tsx
// ── 41. Azteque : voir frames/croix.tsx
// ── 42. Orient : voir frames/lalique.tsx
export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Grimoire,
  givre: Glace,
  pixel: Vaporwave,
  estampe: Laque,
  ticket: Planche,
  neon: NeonVille,
  manga: FilmNoir,
  pellicule: Riso,
  tarot: ArtNouveau,
  blueprint: Steampunk,
  aquarelle: Serre,
  versus: Arene,
  timbre: Topo,
  thermique: Thermique,
  journal: Magazine,
  kintsugi: Holi,
  comics: Genga,
  hublot: GrandBleu,
  bureau: Glitch,
  wanted: PoseLongue,
  vinyle: Bulles,
  atlas: EvCeleste,
  cahier: Mirage,
  synthwave: Orage,
  passeport: Daguerreotype,
  "carte-a-jouer": Plage,
  radio: Jetable,
  graffiti: Pochoir,
  photomaton: Filantes,
  riso: Lucioles,
  rpg: Matsuri,
  cassette: Fanzine,
  tableau: TableauNoir,
  metro: MiroirDeau,
  encre: Encre,
  fiche: Impression,
  vitrail: Gothique,
  azulejo: Ambre,
  origami: ChatNuage,
  billet: Billet,
  broderie: Croix,
  "annees-folles": Lalique,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
