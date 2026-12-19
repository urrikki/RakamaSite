import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Vaporwave } from "./frames/vaporwave";
import { Ko } from "./frames/ko";
import { Shikishi } from "./frames/shikishi";
import { Succes } from "./frames/succes";
import { Selection } from "./frames/selection";
import { Victoire } from "./frames/victoire";
import { Gradee } from "./frames/gradee";
import { Ultimate } from "./frames/ultimate";
import { TableauNoir } from "./frames/tableaunoir";
import { Fanzine } from "./frames/fanzine";
import { Alerte } from "./frames/alerte";
import { VisualNovel } from "./frames/visualnovel";
import { Voeu } from "./frames/voeu";
import { Continuer } from "./frames/continuer";
import { Remaster } from "./frames/remaster";
import { Pickup } from "./frames/pickup";
import { CahierVac } from "./frames/cahiervac";
import { HeureDoree } from "./frames/heuredoree";
import { Evolution } from "./frames/evolution";
import { Jaquette } from "./frames/jaquette";
import { Wanted } from "./frames/wanted";
import { Statut } from "./frames/statut";
import { Brasier } from "./frames/brasier";
import { Comics } from "./frames/comics";
import { Election } from "./frames/election";
import { Magazine } from "./frames/magazine";
import { Thermique } from "./frames/thermique";
import { Puzzle } from "./frames/puzzle";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Poste } from "./frames/poste";
import { Profil } from "./frames/profil";
import { Riso } from "./frames/riso";
import { FilmNoir } from "./frames/filmnoir";
import { Tome } from "./frames/tome";
import { Instax } from "./frames/instax";
import { Glace } from "./frames/glace";
import { Laque } from "./frames/laque";
import { Celeste } from "./frames/celeste";
import { Direct } from "./frames/direct";
import { ChatNuage } from "./frames/chatnuage";
import { ASuivre } from "./frames/asuivre";
import "./skins.css";

// ─────────────────────────────────────────────────────────────
// Skins a concept des cartes evenement : une idee par semaine, une carte
// structurellement differente (comme les Archives en ecran cathodique).
// Toutes les tailles sont en em (1em = largeur de la carte / 22).
// `day` = numero du pack dans la semaine (1 a 7) : chaque skin le montre a sa facon.
// ─────────────────────────────────────────────────────────────

export type SkinProps = { card: CardT; day: number; seed: number };



// ── 1. Grimoire : voir frames/instax.tsx
// ── 2. Palais de glace : voir frames/glace.tsx
// ── 3. Vaporwave : voir frames/vaporwave.tsx

// ── 4. Laque japonaise : voir frames/laque.tsx
// ── 5. Planche de manga : voir frames/tome.tsx
// ── 6. Neon : voir NeonVille (import plus haut)
// ── 7. Film noir : voir frames/filmnoir.tsx
// ── 8. Risographie : voir frames/riso.tsx
// ── 9. ArtNouveau : voir frames/profil.tsx
// ── 10. Steampunk : voir frames/poste.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/puzzle.tsx
// ── 14. Volcan : voir frames/thermique.tsx
// ── 15. Enluminure : voir frames/magazine.tsx
// ── 16. Joaillerie : voir frames/election.tsx
// ── 17. Jukebox : voir frames/comics.tsx
// ── 18. Nacre : voir frames/brasier.tsx
// ── 19. Robot : voir frames/statut.tsx
// ── 20. Sablier : voir frames/wanted.tsx
// ── 21. Montgolfiere : voir frames/jaquette.tsx
// ── 22. Celeste : voir Celeste (import plus haut)
// ── 23. Egypte : voir frames/evolution.tsx
// ── 24. Tempete : voir frames/heuredoree.tsx
// ── 25. Station : voir frames/cahiervac.tsx
// ── 26. Casino : voir frames/pickup.tsx
// ── 27. Horlogerie : voir frames/remaster.tsx
// ── 28. Forge : voir frames/continuer.tsx
// ── 29. Miroir : voir frames/voeu.tsx
// ── 30. Byzance : voir frames/visualnovel.tsx
// ── 31. Echiquier : voir frames/alerte.tsx
// ── 32. Viking : voir frames/fanzine.tsx
// ── 33. Ruche : voir frames/tableaunoir.tsx
// ── 34. Arabesque : voir frames/ultimate.tsx
// ── 35. Chine : voir frames/gradee.tsx
// ── 36. Alchimie : voir frames/victoire.tsx
// ── 37. Gothique : voir frames/asuivre.tsx
// ── 38. Aurore : voir frames/selection.tsx
// ── 39. Mignon : voir frames/chatnuage.tsx
// ── 40. Venise : voir frames/succes.tsx
// ── 41. Azteque : voir frames/shikishi.tsx
// ── 42. Orient : voir frames/ko.tsx
export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Instax,
  givre: Glace,
  pixel: Vaporwave,
  estampe: Laque,
  ticket: Tome,
  neon: Direct,
  manga: FilmNoir,
  pellicule: Riso,
  tarot: Profil,
  blueprint: Poste,
  aquarelle: Serre,
  versus: Arene,
  timbre: Puzzle,
  thermique: Thermique,
  journal: Magazine,
  kintsugi: Election,
  comics: Comics,
  hublot: Brasier,
  bureau: Statut,
  wanted: Wanted,
  vinyle: Jaquette,
  atlas: Celeste,
  cahier: Evolution,
  synthwave: HeureDoree,
  passeport: CahierVac,
  "carte-a-jouer": Pickup,
  radio: Remaster,
  graffiti: Continuer,
  photomaton: Voeu,
  riso: VisualNovel,
  rpg: Alerte,
  cassette: Fanzine,
  tableau: TableauNoir,
  metro: Ultimate,
  encre: Gradee,
  fiche: Victoire,
  vitrail: ASuivre,
  azulejo: Selection,
  origami: ChatNuage,
  billet: Succes,
  broderie: Shikishi,
  "annees-folles": Ko,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
