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
  /** "female" : les packs de la semaine ne donnent que des persos feminins (Mignon, demande d'Urrikki le 2026-12-14) */
  only?: "female";
}

export const EVENTS: GameEvent[] = [
  // Fêtes populaires : skin festif (motifs, particules). Les autres semaines :
  // un objet fabriqué (borne, grimoire, reliquaire…) : l'id reste, le thème a changé le 2026-12-06.
  { id: "thanksgiving-2026", name: "Forêt d'automne", start: "2026-11-23", blurb: "Une page d'herbier : étiquette manuscrite et feuille d'érable séchée, scotchée sur le portrait." },
  { id: "polaroid-2026", name: "Instantané", start: "2026-11-30", blurb: "La photo instantanée qu'on vient de prendre, sous les flashs des photographes." },
  { id: "givre-2026", name: "Palais de glace", start: "2026-12-07", blurb: "Un miroir de cristal facetté, serti d'argent, où la lumière se diffracte." },
  { id: "pixel-2026", name: "Vaporwave", start: "2026-12-14", blurb: "Un coucher de soleil de cassette VHS, entre deux palmiers." },
  { id: "noel-2026", name: "Noël", start: "2026-12-21", blurb: "Une boule de verre dans le sapin : la guirlande clignote, la neige tombe, et une poussière d'or fait le tour du verre." },
  { id: "nouvel-an-2027", name: "Nouvel An 2027", start: "2026-12-28", blurb: "Le réveillon façon 1927 : or et laque noire, perles, champagne et feux d'artifice autour du perso." },
  { id: "epiphanie-2027", name: "Quinte royale", start: "2027-01-04", blurb: "Dix, valet, dame, roi de cœur… la dernière carte arrive face cachée, se soulève, se retourne : l'as, c'est ton perso. Quinte flush royale !" },
  { id: "estampe-2027", name: "Laque japonaise", start: "2027-01-11", blurb: "Un kakemono de soie suspendu sur un mur de laque noire, entre deux branches de cerisier en maki-e qui perdent leurs pétales." },
  { id: "ticket-2027", name: "Tome de manga", start: "2027-01-18", blurb: "Le perso est en couverture d'un tome de manga." },
  { id: "neon-2027", name: "Flash info", start: "2027-01-25", blurb: "Édition spéciale : il fait l'ouverture du journal, en direct." },
  { id: "chandeleur-2027", name: "Coup spécial", start: "2027-02-01", blurb: "Le plan d'anime juste avant l'attaque ultime : une bande tranche l'écran et montre le regard du perso en très gros plan, lignes de concentration, nom crié au pinceau." },
  { id: "saint-valentin-2027", name: "Saint-Valentin", start: "2027-02-08", blurb: "Sur une appli de rencontre : un profil à liker, et des cœurs qui s'envolent du bouton." },
  { id: "manga-2027", name: "Film noir", start: "2027-02-15", blurb: "Une nuit de pluie en noir et blanc : les stores barrent le perso de lumière, la fumée monte, le titre s'affiche." },
  { id: "pellicule-2027", name: "Risographie", start: "2027-02-22", blurb: "Une affiche imprimée en deux encres, orange et bleu : des formes découpées tout autour, et le bleu qui se décale quand le tambour patine." },
  { id: "tarot-2027", name: "Profil", start: "2027-03-01", blurb: "La page de profil du perso, comme dans un guide officiel : numéro, hexagone des paramètres, œuvre et rang." },
  { id: "blueprint-2027", name: "Timbre-poste", start: "2027-03-08", blurb: "Il a son timbre. Tiens-le devant la lampe pour voir le filigrane." },
  { id: "aquarelle-2027", name: "Serre botanique", start: "2027-03-15", blurb: "Une serre tropicale au petit matin : la verrière de fer, des massifs fleuris dans les coins, et son nom sur la vitre du bas." },
  { id: "paques-2027", name: "Pâques", start: "2027-03-22", blurb: "Le panier d'œufs de Pâques : œufs peints et en papier d'alu dans la paille, un nœud de ruban, le nom en chocolat." },
  { id: "versus-2027", name: "Arène", start: "2027-03-29", blurb: "L’écran de sélection d’un jeu de combat : le perso est le combattant choisi, avec sa fiche et sa barre de vie." },
  { id: "timbre-2027", name: "Puzzle", start: "2027-04-05", blurb: "Le perso en puzzle tout juste fini : 300 à 2000 pièces selon son classement, titre en relief comme sur la boîte." },
  { id: "thermique-2027", name: "Thermique", start: "2027-04-12", blurb: "Le perso traqué à la caméra thermique : les crochets le cherchent puis se verrouillent sur son visage, le pouls s'affole." },
  { id: "journal-2027", name: "Une de magazine", start: "2027-04-19", blurb: "Le perso fait la couverture d’un magazine d’anime : titre, dossier spécial, gros titre, pastille collector et code-barres." },
  { id: "kintsugi-2027", name: "Élections", start: "2027-04-26", blurb: "Ton perso se présente : affiche de campagne sérigraphiée en quatre encres, slogan du jour, estimation de 20 h et victoire dès le premier tour." },
  { id: "comics-2027", name: "Comics", start: "2027-05-03", blurb: "Le perso en couverture de comics : titre géant en relief, lignes d'action, trame de points, accroche « Le grand retour ! »." },
  { id: "hublot-2027", name: "Ascenseur", start: "2027-05-10", blurb: "Un palace des années 20 : l'aiguille monte jusqu'à l'étage du jour, les portes dorées s'ouvrent, et on entre." },
  { id: "bureau-2027", name: "Au Louvre", start: "2027-05-17", blurb: "Ton perso est accroché au Louvre : on entre dans la salle, on passe le cordon rouge, on s'arrête devant le tableau et son cartel doré, puis on recule." },
  { id: "wanted-2027", name: "Avis de recherche", start: "2027-05-24", blurb: "Sa tête est mise à prix : l'affiche WANTED est clouée au mur du saloon, la prime grimpe avec son rang." },
  { id: "vinyle-2027", name: "Jaquette", start: "2027-05-31", blurb: "Ton perso a son jeu vidéo : la boîte montre son dos, tourne dans la lumière et vient vers toi, logo de métal, autocollant collector et reflet sur le plastique." },
  { id: "atlas-2027", name: "Céleste", start: "2027-06-07", blurb: "Une carte du ciel gravée à l'or, l'anneau des signes tourne autour de lui." },
  { id: "cahier-2027", name: "Évolution", start: "2027-06-14", blurb: "L'écran d'évolution des jeux de monstres : le perso palpite en lumière bleue, éclair blanc, puis il rayonne sous sa vraie forme." },
  { id: "fete-de-la-musique-2027", name: "Puissance max", start: "2027-06-21", blurb: "Le perso libère toute sa puissance : aura dorée qui monte des bords, éclairs, cailloux qui s'envolent, onde de choc." },
  { id: "synthwave-2027", name: "Séance en relief", start: "2027-06-28", blurb: "Ton perso sort de l'écran : image dédoublée rouge et cyan, les lunettes de carton descendent, tout devient net et avance vers toi." },
  { id: "passeport-2027", name: "Cahier de vacances", start: "2027-07-05", blurb: "Exercice du jour : colorie ton perso. Le crayon lui rend ses couleurs hachure après hachure, et la maîtresse met la note. La souris avance le coloriage." },
  { id: "14-juillet-2027", name: "Clap", start: "2027-07-12", blurb: "Le tournage du film du perso : la claquette s'ouvre et claque devant la caméra, titre et prise écrits à la craie." },
  { id: "carte-a-jouer-2027", name: "Pick up", start: "2027-07-19", blurb: "La bannière d'invocation limitée du perso : PICK UP !, taux augmenté, bouton Invoquer ×10." },
  { id: "radio-2027", name: "Remaster", start: "2027-07-26", blurb: "L'écran titre du jeu de ton perso, en pixels de 1996 à gauche et remasterisé en 2027 à droite. Le curseur balaie l'image et suit la souris." },
  { id: "graffiti-2027", name: "Continue ?", start: "2027-08-02", blurb: "Game over : le perso passe au gris, le compte à rebours descend. Une pièce au survol, et il revient en couleurs." },
  { id: "photomaton-2027", name: "Cinq étoiles", start: "2027-08-09", blurb: "Le perso est le cinq étoiles qu'on vient de tirer." },
  { id: "riso-2027", name: "Visual novel", start: "2027-08-16", blurb: "L'écran d'un visual novel : enquête, rivalité, aventure… le perso a toujours une réplique." },
  { id: "rpg-2027", name: "Boss final", start: "2027-08-23", blurb: "Alerte : un boss approche. Le bandeau rouge WARNING barre l'écran, les gyrophares tournent, la cible est identifiée." },
  { id: "cassette-2027", name: "Fanzine punk", start: "2027-08-30", blurb: "Photocopié sur papier cyan, découpé, collé : son nom en lettres de magazine." },
  { id: "tableau-2027", name: "Tableau noir", start: "2027-09-06", blurb: "La rentrée : il est dessiné à la craie, son nom écrit dessous." },
  { id: "metro-2027", name: "Album à vignettes", start: "2027-09-13", blurb: "La brillante qui manquait à l'album : elle arrive en planant, se colle dans sa case entre les rangs voisins, et la page s'approche." },
  { id: "encre-2027", name: "Carte gradée", start: "2027-09-20", blurb: "La carte rare de ton perso sort de l'expertise : boîtier d'acrylique qui pivote, étiquette noir et or, quatre sous-notes, puis le 10 parfait qui tombe." },
  { id: "fiche-2027", name: "Victoire", start: "2027-09-27", blurb: "L'écran de fin de combat : VICTOIRE !, l'expérience qui monte, LEVEL UP et le butin du perso." },
  { id: "vitrail-2027", name: "À suivre", start: "2027-10-04", blurb: "La fin d'un épisode : l'image se fige d'un coup de zoom penché, vire au sépia, et la flèche À SUIVRE glisse en bas." },
  { id: "azulejo-2027", name: "Sélection", start: "2027-10-11", blurb: "L'écran de choix du combattant : le curseur 1P s'arrête sur le perso, son nom glisse, PRÊT ! au survol." },
  { id: "origami-2027", name: "Mignon", start: "2027-10-18", blurb: "Un chat-nuage tout doux porte son nom. Cette semaine, que des persos féminins.", only: "female" },
  { id: "halloween-2027", name: "Halloween", start: "2027-10-25", blurb: "Tout est dans le noir : ta souris est la lampe torche. Dans l’ombre, des yeux te regardent, et la pile va lâcher." },
  { id: "billet-2027", name: "Succès débloqué", start: "2027-11-01", blurb: "Le perso vient de débloquer un trophée : bulle de notification, rond vert qui jaillit, gerbe de lumière et rareté." },
  { id: "broderie-2027", name: "Dédicace", start: "2027-11-08", blurb: "Le shikishi dédicacé du perso : liseré d'or pailleté, grande signature au feutre or, sceau rouge de l'auteur." },
  { id: "annees-folles-2027", name: "K.O.", start: "2027-11-15", blurb: "La fin d'un round de jeu de combat : la barre adverse tombe à zéro, éclair, secousse, et K.O. claque à l'écran." },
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
