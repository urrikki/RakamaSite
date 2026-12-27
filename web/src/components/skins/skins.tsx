import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Vaporwave } from "./frames/vaporwave";
import { Dominos } from "./frames/dominos";
import { Rideau } from "./frames/rideau";
import { Torii } from "./frames/torii";
import { Coffre } from "./frames/coffre";
import { Cube } from "./frames/cube";
import { Enquete } from "./frames/enquete";
import { Album } from "./frames/album";
import { TableauNoir } from "./frames/tableaunoir";
import { Fanzine } from "./frames/fanzine";
import { Alerte } from "./frames/alerte";
import { VisualNovel } from "./frames/visualnovel";
import { Voeu } from "./frames/voeu";
import { Continuer } from "./frames/continuer";
import { Osaka } from "./frames/osaka";
import { Tournesols } from "./frames/tournesols";
import { Tanabata } from "./frames/tanabata";
import { Relief } from "./frames/relief";
import { Evolution } from "./frames/evolution";
import { Jaquette } from "./frames/jaquette";
import { Wanted } from "./frames/wanted";
import { Louvre } from "./frames/louvre";
import { Palace } from "./frames/palace";
import { Comics } from "./frames/comics";
import { Election } from "./frames/election";
import { Magazine } from "./frames/magazine";
import { Thermique } from "./frames/thermique";
import { Puzzle } from "./frames/puzzle";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Poste } from "./frames/poste";
import { Papillons } from "./frames/papillons";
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
// ── 9. ArtNouveau : voir frames/papillons.tsx
// ── 10. Steampunk : voir frames/poste.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/puzzle.tsx
// ── 14. Volcan : voir frames/thermique.tsx
// ── 15. Enluminure : voir frames/magazine.tsx
// ── 16. Joaillerie : voir frames/election.tsx
// ── 17. Jukebox : voir frames/comics.tsx
// ── 18. Nacre : voir frames/palace.tsx
// ── 19. Robot : voir frames/louvre.tsx
// ── 20. Sablier : voir frames/wanted.tsx
// ── 21. Montgolfiere : voir frames/jaquette.tsx
// ── 22. Celeste : voir Celeste (import plus haut)
// ── 23. Egypte : voir frames/evolution.tsx
// ── 24. Tempete : voir frames/relief.tsx
// ── 25. Station : voir frames/tanabata.tsx
// ── 26. Casino : voir frames/tournesols.tsx
// ── 27. Horlogerie : voir frames/osaka.tsx
// ── 28. Forge : voir frames/continuer.tsx
// ── 29. Miroir : voir frames/voeu.tsx
// ── 30. Byzance : voir frames/visualnovel.tsx
// ── 31. Echiquier : voir frames/alerte.tsx
// ── 32. Viking : voir frames/fanzine.tsx
// ── 33. Ruche : voir frames/tableaunoir.tsx
// ── 34. Arabesque : voir frames/album.tsx
// ── 35. Chine : voir frames/enquete.tsx
// ── 36. Alchimie : voir frames/cube.tsx
// ── 37. Gothique : voir frames/asuivre.tsx
// ── 38. Aurore : voir frames/coffre.tsx
// ── 39. Mignon : voir frames/chatnuage.tsx
// ── 40. Venise : voir frames/torii.tsx
// ── 41. Azteque : voir frames/rideau.tsx
// ── 42. Orient : voir frames/dominos.tsx
export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Instax,
  givre: Glace,
  pixel: Vaporwave,
  estampe: Laque,
  ticket: Tome,
  neon: Direct,
  manga: FilmNoir,
  pellicule: Riso,
  tarot: Papillons,
  blueprint: Poste,
  aquarelle: Serre,
  versus: Arene,
  timbre: Puzzle,
  thermique: Thermique,
  journal: Magazine,
  kintsugi: Election,
  comics: Comics,
  hublot: Palace,
  bureau: Louvre,
  wanted: Wanted,
  vinyle: Jaquette,
  atlas: Celeste,
  cahier: Evolution,
  synthwave: Relief,
  passeport: Tanabata,
  "carte-a-jouer": Tournesols,
  radio: Osaka,
  graffiti: Continuer,
  photomaton: Voeu,
  riso: VisualNovel,
  rpg: Alerte,
  cassette: Fanzine,
  tableau: TableauNoir,
  metro: Album,
  encre: Enquete,
  fiche: Cube,
  vitrail: ASuivre,
  azulejo: Coffre,
  origami: ChatNuage,
  billet: Torii,
  broderie: Rideau,
  "annees-folles": Dominos,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
