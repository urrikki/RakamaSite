import type { ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Vaporwave } from "./frames/vaporwave";
import { Perles } from "./frames/perles";
import { Cellulo } from "./frames/cellulo";
import { Coupure } from "./frames/coupure";
import { Grattage } from "./frames/grattage";
import { Tsukimi } from "./frames/tsukimi";
import { Encre } from "./frames/encre";
import { MiroirDeau } from "./frames/miroirdeau";
import { TableauNoir } from "./frames/tableaunoir";
import { Fanzine } from "./frames/fanzine";
import { Kingyo } from "./frames/kingyo";
import { Lanternes } from "./frames/lanternes";
import { Voeu } from "./frames/voeu";
import { Eclipse } from "./frames/eclipse";
import { Generique } from "./frames/generique";
import { Postale } from "./frames/postale";
import { Passeport } from "./frames/passeport";
import { Feu } from "./frames/feu";
import { Train } from "./frames/train";
import { Vinyle } from "./frames/vinyle";
import { AvantPremiere } from "./frames/avantpremiere";
import { Contact } from "./frames/contact";
import { Champion } from "./frames/champion";
import { Affiche } from "./frames/affiche";
import { Kintsugi } from "./frames/kintsugi";
import { Magazine } from "./frames/magazine";
import { Hanami } from "./frames/hanami";
import { Topo } from "./frames/topo";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Poste } from "./frames/poste";
import { ArtNouveau } from "./frames/artnouveau";
import { Riso } from "./frames/riso";
import { FilmNoir } from "./frames/filmnoir";
import { Tome } from "./frames/tome";
import { Planche } from "./frames/planche";
import { Glace } from "./frames/glace";
import { Laque } from "./frames/laque";
import { Celeste } from "./frames/celeste";
import { Direct } from "./frames/direct";
import { ChatNuage } from "./frames/chatnuage";
import { Cathedrale } from "./frames/cathedrale";
import "./skins.css";

// ─────────────────────────────────────────────────────────────
// Skins a concept des cartes evenement : une idee par semaine, une carte
// structurellement differente (comme les Archives en ecran cathodique).
// Toutes les tailles sont en em (1em = largeur de la carte / 22).
// `day` = numero du pack dans la semaine (1 a 7) : chaque skin le montre a sa facon.
// ─────────────────────────────────────────────────────────────

export type SkinProps = { card: CardT; day: number; seed: number };



// ── 1. Grimoire : voir frames/planche.tsx
// ── 2. Palais de glace : voir frames/glace.tsx
// ── 3. Vaporwave : voir frames/vaporwave.tsx

// ── 4. Laque japonaise : voir frames/laque.tsx
// ── 5. Planche de manga : voir frames/tome.tsx
// ── 6. Neon : voir NeonVille (import plus haut)
// ── 7. Film noir : voir frames/filmnoir.tsx
// ── 8. Risographie : voir frames/riso.tsx
// ── 9. ArtNouveau : voir frames/artnouveau.tsx
// ── 10. Steampunk : voir frames/poste.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/topo.tsx
// ── 14. Volcan : voir frames/hanami.tsx
// ── 15. Enluminure : voir frames/magazine.tsx
// ── 16. Joaillerie : voir frames/kintsugi.tsx
// ── 17. Jukebox : voir frames/affiche.tsx
// ── 18. Nacre : voir frames/champion.tsx
// ── 19. Robot : voir frames/contact.tsx
// ── 20. Sablier : voir frames/avantpremiere.tsx
// ── 21. Montgolfiere : voir frames/vinyle.tsx
// ── 22. Celeste : voir Celeste (import plus haut)
// ── 23. Egypte : voir frames/train.tsx
// ── 24. Tempete : voir frames/feu.tsx
// ── 25. Station : voir frames/passeport.tsx
// ── 26. Casino : voir frames/postale.tsx
// ── 27. Horlogerie : voir frames/generique.tsx
// ── 28. Forge : voir frames/eclipse.tsx
// ── 29. Miroir : voir frames/voeu.tsx
// ── 30. Byzance : voir frames/lanternes.tsx
// ── 31. Echiquier : voir frames/kingyo.tsx
// ── 32. Viking : voir frames/fanzine.tsx
// ── 33. Ruche : voir frames/tableaunoir.tsx
// ── 34. Arabesque : voir frames/miroirdeau.tsx
// ── 35. Chine : voir frames/encre.tsx
// ── 36. Alchimie : voir frames/tsukimi.tsx
// ── 37. Gothique : voir frames/cathedrale.tsx
// ── 38. Aurore : voir frames/grattage.tsx
// ── 39. Mignon : voir frames/chatnuage.tsx
// ── 40. Venise : voir frames/coupure.tsx
// ── 41. Azteque : voir frames/cellulo.tsx
// ── 42. Orient : voir frames/perles.tsx
export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Planche,
  givre: Glace,
  pixel: Vaporwave,
  estampe: Laque,
  ticket: Tome,
  neon: Direct,
  manga: FilmNoir,
  pellicule: Riso,
  tarot: ArtNouveau,
  blueprint: Poste,
  aquarelle: Serre,
  versus: Arene,
  timbre: Topo,
  thermique: Hanami,
  journal: Magazine,
  kintsugi: Kintsugi,
  comics: Affiche,
  hublot: Champion,
  bureau: Contact,
  wanted: AvantPremiere,
  vinyle: Vinyle,
  atlas: Celeste,
  cahier: Train,
  synthwave: Feu,
  passeport: Passeport,
  "carte-a-jouer": Postale,
  radio: Generique,
  graffiti: Eclipse,
  photomaton: Voeu,
  riso: Lanternes,
  rpg: Kingyo,
  cassette: Fanzine,
  tableau: TableauNoir,
  metro: MiroirDeau,
  encre: Encre,
  fiche: Tsukimi,
  vitrail: Cathedrale,
  azulejo: Grattage,
  origami: ChatNuage,
  billet: Coupure,
  broderie: Cellulo,
  "annees-folles": Perles,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
