import { TIMEZONE } from "./config.ts";

// ─────────────────────────────────────────────
// Calendrier : 1 evenement par semaine (lundi -> dimanche, heure de Paris).
// Chaque jour de la semaine donne 1 pack evenement (7 max), cumulables et
// ouvrables plus tard, meme apres la fin de l'evenement.
// Les visuels (bordure, particules) sont definis cote site, par `id`.
// ─────────────────────────────────────────────

export interface GameEvent {
  id: string;
  name: string;
  start: string; // lundi, YYYY-MM-DD
  blurb: string;
}

export const EVENTS: GameEvent[] = [
  // Fêtes populaires : skin festif (motifs, particules). Les autres semaines :
  // un skin à concept, avec une carte structurellement différente (id = nom du skin).
  { id: "thanksgiving-2026", name: "Thanksgiving", start: "2026-11-23", blurb: "Feuilles d'automne et grand festin." },
  { id: "polaroid-2026", name: "Polaroïd", start: "2026-11-30", blurb: "Chaque carte sort de l'appareil comme une photo instantanée, punaisée au liège." },
  { id: "givre-2026", name: "Vitre givrée", start: "2026-12-07", blurb: "Le froid a pris les cartes : passe la souris pour effacer le givre." },
  { id: "pixel-2026", name: "Cartouche 8 bits", start: "2026-12-14", blurb: "Les persos passent en quatre tons de vert sur une console de poche." },
  { id: "noel-2026", name: "Noël", start: "2026-12-21", blurb: "Neige, sapin et cadeaux." },
  { id: "nouvel-an-2027", name: "Nouvel An 2027", start: "2026-12-28", blurb: "Feux d'artifice pour la nouvelle année." },
  { id: "epiphanie-2027", name: "Épiphanie", start: "2027-01-04", blurb: "Galette et couronne des rois." },
  { id: "estampe-2027", name: "Estampe d'Edo", start: "2027-01-11", blurb: "Gravure sur bois aux couleurs comptées, cartouche vertical et sceau rouge." },
  { id: "ticket-2027", name: "Avant-première", start: "2027-01-18", blurb: "Un ticket de cinéma par perso, avec talon et numéro de place." },
  { id: "neon-2027", name: "Néo-Tokyo", start: "2027-01-25", blurb: "Tubes néon, aberration chromatique et écran qui grésille." },
  { id: "chandeleur-2027", name: "Chandeleur", start: "2027-02-01", blurb: "Crêpes et chandelles." },
  { id: "saint-valentin-2027", name: "Saint-Valentin", start: "2027-02-08", blurb: "Cœurs et chocolats." },
  { id: "manga-2027", name: "Planche de manga", start: "2027-02-15", blurb: "Noir et blanc, trames et onomatopées : chaque carte est une case." },
  { id: "pellicule-2027", name: "Pellicule 35 mm", start: "2027-02-22", blurb: "Les cartes sortent en négatif ; survole-les pour les développer." },
  { id: "tarot-2027", name: "Arcanes", start: "2027-03-01", blurb: "Un arcane par jour, à deux têtes et à l'or fin." },
  { id: "blueprint-2027", name: "Plan d'architecte", start: "2027-03-08", blurb: "Cyanotype, cotes et cartouche : les persos passent au bureau d'études." },
  { id: "aquarelle-2027", name: "Carnet d'aquarelle", start: "2027-03-15", blurb: "Peints à l'eau, bords qui bavent et nuancier dans la marge." },
  { id: "paques-2027", name: "Pâques", start: "2027-03-22", blurb: "Œufs peints et cloches volantes." },
  { id: "versus-2027", name: "Round 1", start: "2027-03-29", blurb: "Écran de combat : barre de vie, chrono et VS." },
  { id: "timbre-2027", name: "Courrier de Tokyo", start: "2027-04-05", blurb: "Un timbre dentelé par jour, oblitéré à la date de la semaine." },
  { id: "thermique-2027", name: "Vision thermique", start: "2027-04-12", blurb: "La caméra infrarouge voit les persos en couleurs de chaleur." },
  { id: "journal-2027", name: "Édition spéciale", start: "2027-04-19", blurb: "Le perso fait la une du Rakama Quotidien." },
  { id: "kintsugi-2027", name: "Kintsugi", start: "2027-04-26", blurb: "Des cartes réparées à l'or : chaque fêlure est unique." },
  { id: "comics-2027", name: "Pop art", start: "2027-05-03", blurb: "Trames de points, cases et onomatopées façon comics des années 60." },
  { id: "hublot-2027", name: "Abysses", start: "2027-05-10", blurb: "Vu par le hublot d'un sous-marin, à grande profondeur." },
  { id: "bureau-2027", name: "Bureau 98", start: "2027-05-17", blurb: "Les persos s'ouvrent dans la visionneuse d'un vieil ordinateur." },
  { id: "wanted-2027", name: "Avis de recherche", start: "2027-05-24", blurb: "Des affiches de prime clouées au mur : plus le perso est connu, plus la prime grimpe." },
  { id: "vinyle-2027", name: "Face A", start: "2027-05-31", blurb: "Une pochette de vinyle par perso, avec le disque qui dépasse." },
  { id: "atlas-2027", name: "Atlas céleste", start: "2027-06-07", blurb: "Des cartes du ciel : chaque perso devient une constellation." },
  { id: "cahier-2027", name: "Cahier Seyès", start: "2027-06-14", blurb: "Collé au scotch dans un cahier d'écolier, écrit à la plume." },
  { id: "fete-de-la-musique-2027", name: "Fête de la musique", start: "2027-06-21", blurb: "Notes, scènes et concerts dans la rue." },
  { id: "synthwave-2027", name: "Outrun 1986", start: "2027-06-28", blurb: "Soleil couchant à rayures, grille au sol et lettres chromées." },
  { id: "passeport-2027", name: "Passeport", start: "2027-07-05", blurb: "Page d'identité, tampons de voyage et ligne lisible par machine." },
  { id: "14-juillet-2027", name: "14 Juillet", start: "2027-07-12", blurb: "Bleu, blanc, rouge et feux d'artifice." },
  { id: "carte-a-jouer-2027", name: "As de cœur", start: "2027-07-19", blurb: "Des cartes à jouer à deux têtes, comme les figures d'un jeu de 52." },
  { id: "radio-2027", name: "Radiographie", start: "2027-07-26", blurb: "Les persos passent aux rayons X, sur le négatoscope." },
  { id: "graffiti-2027", name: "Mur de Shibuya", start: "2027-08-02", blurb: "Pochoirs, coulures et tags sur briques." },
  { id: "photomaton-2027", name: "Photomaton", start: "2027-08-09", blurb: "Quatre poses, quatre éclairages, une bande à garder." },
  { id: "riso-2027", name: "Risographie", start: "2027-08-16", blurb: "Deux encres décalées, rose fluo et bleu, sur papier mat." },
  { id: "rpg-2027", name: "Boîte de dialogue", start: "2027-08-23", blurb: "Le perso rejoint l'équipe dans une boîte de dialogue de RPG." },
  { id: "cassette-2027", name: "Mixtape", start: "2027-08-30", blurb: "Une cassette audio par perso, étiquette écrite à la main." },
  { id: "tableau-2027", name: "Tableau noir", start: "2027-09-06", blurb: "C'est la rentrée : les persos dessinés à la craie." },
  { id: "metro-2027", name: "Ligne Yamanote", start: "2027-09-13", blurb: "Chaque perso devient une station du métro de Tokyo." },
  { id: "encre-2027", name: "Encre de Chine", start: "2027-09-20", blurb: "Lavis à l'encre sur papier de riz, sceau rouge." },
  { id: "fiche-2027", name: "Fiche de bibliothèque", start: "2027-09-27", blurb: "Classée, tamponnée, rangée : la fiche cartonnée du perso." },
  { id: "vitrail-2027", name: "Vitrail", start: "2027-10-04", blurb: "Verre teinté et plombs : la lumière traverse la carte." },
  { id: "azulejo-2027", name: "Azulejos", start: "2027-10-11", blurb: "Un cadre de carreaux de faïence bleu et blanc." },
  { id: "origami-2027", name: "Pliage", start: "2027-10-18", blurb: "Papier plié, plis marqués et grue en origami." },
  { id: "halloween-2027", name: "Halloween", start: "2027-10-25", blurb: "Citrouilles, fantômes et chauves-souris." },
  { id: "billet-2027", name: "Billet de banque", start: "2027-11-01", blurb: "Guilloches, filigrane et portrait dans l'ovale." },
  { id: "broderie-2027", name: "Écusson brodé", start: "2027-11-08", blurb: "Cousu au point satin, bordure surpiquée." },
  { id: "annees-folles-2027", name: "Cinéma muet", start: "2027-11-15", blurb: "Années 20 : sépia qui tremble et intertitre Art déco." },
];

const DAY_MS = 24 * 3600 * 1000;

/** Date du jour a Paris, format YYYY-MM-DD */
export function parisDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function dayNumber(isoDay: string): number {
  return Math.round(Date.parse(isoDay + "T00:00:00Z") / DAY_MS);
}

/** Nombre de packs debloques pour un event (0 a 7) */
export function unlockedDays(ev: GameEvent, today = parisDay()): number {
  const diff = dayNumber(today) - dayNumber(ev.start);
  if (diff < 0) return 0;
  return Math.min(7, diff + 1);
}

export function currentEvent(today = parisDay()): GameEvent | undefined {
  return EVENTS.find((e) => {
    const d = dayNumber(today) - dayNumber(e.start);
    return d >= 0 && d < 7;
  });
}

export function eventById(id: string): GameEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

export function endOf(ev: GameEvent): string {
  return new Date((dayNumber(ev.start) + 6) * DAY_MS).toISOString().slice(0, 10);
}
