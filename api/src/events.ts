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
  // un objet fabriqué (borne, grimoire, reliquaire…) : l'id reste, le thème a changé le 2026-12-06.
  { id: "thanksgiving-2026", name: "Forêt d'automne", start: "2026-11-23", blurb: "Une page d'herbier : étiquette manuscrite et feuille d'érable séchée, scotchée sur le portrait." },
  { id: "polaroid-2026", name: "Grimoire", start: "2026-11-30", blurb: "La carte est un livre de sorts relié de cuir, fermoirs de laiton et runes qui luisent." },
  { id: "givre-2026", name: "Palais de glace", start: "2026-12-07", blurb: "Un miroir de cristal facetté, serti d'argent, où la lumière se diffracte." },
  { id: "pixel-2026", name: "Vaporwave", start: "2026-12-14", blurb: "Un coucher de soleil de cassette VHS : deux grands palmiers, des montagnes en fil de fer et un sol de néon qui file vers l'horizon." },
  { id: "noel-2026", name: "Noël", start: "2026-12-21", blurb: "Une boule de verre dans le sapin : la guirlande clignote, la neige tombe, et une poussière d'or fait le tour du verre." },
  { id: "nouvel-an-2027", name: "Nouvel An 2027", start: "2026-12-28", blurb: "Le réveillon façon 1927 : or et laque noire, perles, champagne et feux d'artifice autour du perso." },
  { id: "epiphanie-2027", name: "Les Rois mages", start: "2027-01-04", blurb: "Trois rois suivent l'étoile du berger : la caravane avance sur la crête des dunes, sous un ciel d'or et de nuit." },
  { id: "estampe-2027", name: "Laque japonaise", start: "2027-01-11", blurb: "Le perso est peint sur un rouleau de soie, sous des branches de cerisier laquées d'or qui perdent leurs pétales au vent." },
  { id: "ticket-2027", name: "Planche de manga", start: "2027-01-18", blurb: "La page couleur d'un shonen : les traits de vitesse foncent vers le perso, le grondement enfle, et son nom éclate dans une bulle." },
  { id: "neon-2027", name: "Néon", start: "2027-01-25", blurb: "Une ruelle d'enseignes à Tokyo, une nuit de pluie : les tubes s'allument un à un, et le nom se reflète dans la rue mouillée." },
  { id: "chandeleur-2027", name: "Clair-obscur", start: "2027-02-01", blurb: "Un portrait de maître ancien, sous une tenture de velours : la flamme d'une seule bougie éclaire le perso et vacille avec le vent." },
  { id: "saint-valentin-2027", name: "Saint-Valentin", start: "2027-02-08", blurb: "Un tatouage à l'ancienne : un grand cœur qui bat, deux hirondelles, des roses, et le nom sur le ruban." },
  { id: "manga-2027", name: "Film noir", start: "2027-02-15", blurb: "Une nuit de pluie en noir et blanc : les stores barrent le perso de lumière, la fumée monte, le titre s'affiche." },
  { id: "pellicule-2027", name: "Risographie", start: "2027-02-22", blurb: "Une affiche imprimée en deux encres, orange et bleu : des formes découpées tout autour, et le bleu qui se décale quand le tambour patine." },
  { id: "tarot-2027", name: "Art nouveau", start: "2027-03-01", blurb: "Une façade de 1900 couverte de mosaïque : des milliers de tesselles dorées s'allument quand on passe devant." },
  { id: "blueprint-2027", name: "Steampunk", start: "2027-03-08", blurb: "Le brevet d’une machine à vapeur tiré en cyanotype : bleu de Prusse, trait blanc de l’ingénieur et régulateur de Watt qui tourne." },
  { id: "aquarelle-2027", name: "Serre botanique", start: "2027-03-15", blurb: "Le perso pousse sous la verrière parmi les fougères, étiqueté comme une plante de la collection ; le brumisateur arrose la suspension." },
  { id: "paques-2027", name: "Pâques", start: "2027-03-22", blurb: "Le perso éclôt d'un grand œuf peint façon pysanka : la coquille se fend et s'envole, le nom reste écrit sur la bande noire." },
  { id: "versus-2027", name: "Arène", start: "2027-03-29", blurb: "L’écran de sélection d’un jeu de combat : le perso est le combattant choisi, avec sa fiche et sa barre de vie." },
  { id: "timbre-2027", name: "Relevé topographique", start: "2027-04-05", blurb: "Le perso devient une feuille de carte d’état-major : courbes de niveau, teinte d’altitude, sentier balisé et cartouche de la feuille." },
  { id: "thermique-2027", name: "Caméra thermique", start: "2027-04-12", blurb: "Le perso vu par une caméra infrarouge : palette de chaleur, échelle des températures, et la caméra qui bascule sur l’arc-en-ciel." },
  { id: "journal-2027", name: "Une de magazine", start: "2027-04-19", blurb: "Le perso fait la couverture d’un magazine d’anime : titre, dossier spécial, gros titre, pastille collector et code-barres." },
  { id: "kintsugi-2027", name: "Fête des couleurs", start: "2027-04-26", blurb: "Le perso pris dans une bataille de poudres colorées : les nuages éclatent des bords, le nom est écrit au pinceau dans la poudre rose." },
  { id: "comics-2027", name: "Genga", start: "2027-05-03", blurb: "Le perso sur une feuille de production d’animation : dessin clé au crayon d’un côté, couleurs finales de l’autre, et la frontière qui glisse." },
  { id: "hublot-2027", name: "Grand bleu", start: "2027-05-10", blurb: "Le perso sous l’eau en pleine mer : rais de lumière, caustiques qui dansent, bulles, et la profondeur affichée comme sur un ordinateur de plongée." },
  { id: "bureau-2027", name: "Glitch", start: "2027-05-17", blurb: "Le perso comme une vidéo qui se corrompt : aberration chromatique qui suit la souris, et toutes les quelques secondes une rafale de tranches qui sautent." },
  { id: "wanted-2027", name: "Pose longue", start: "2027-05-24", blurb: "Le perso photographié de nuit en pose longue : des traînées de lumière tournent autour de lui et son nom est écrit à la lampe." },
  { id: "vinyle-2027", name: "Bulles de savon", start: "2027-05-31", blurb: "Le perso dans un nuage de bulles de savon irisées qui dérivent, ondulent et éclatent ; la plus petite porte le rang." },
  { id: "atlas-2027", name: "Céleste", start: "2027-06-07", blurb: "Un ciel de nuit sous un arc d'or : constellations, anneau zodiacal et phases de lune." },
  { id: "cahier-2027", name: "Mirage", start: "2027-06-14", blurb: "Le perso en plein désert à midi : sous l’horizon brûlant, son reflet tremble comme une fausse étendue d’eau, et le sable file en rafales." },
  { id: "fete-de-la-musique-2027", name: "Fête de la musique", start: "2027-06-21", blurb: "Le perso est l’artiste sur scène, vu depuis la fosse : faisceaux de couleur, fumée, et la foule qui saute quand le beat tombe." },
  { id: "synthwave-2027", name: "Orage", start: "2027-06-28", blurb: "Le perso sous un orage de nuit : la pluie tombe en biais, et à chaque éclair l’image s’illumine d’un coup et la carte tremble." },
  { id: "passeport-2027", name: "Daguerréotype", start: "2027-07-05", blurb: "Le perso sur une plaque d’argent de 1840 : ternissure irisée sur les bords, et comme un vrai miroir l’image bascule en négatif sous la lumière." },
  { id: "14-juillet-2027", name: "14 Juillet", start: "2027-07-12", blurb: "Le défilé aérien : trois avions en formation passent au-dessus du perso et déroulent leurs fumées bleue, blanche et rouge." },
  { id: "carte-a-jouer-2027", name: "Plage", start: "2027-07-19", blurb: "Le perso à la plage en plein été : son nom est écrit du doigt dans le sable, une vague vient l’effacer et il se réécrit." },
  { id: "radio-2027", name: "Appareil jetable", start: "2027-07-26", blurb: "Le perso pris au flash d’un appareil jetable de vacances : couleurs de pellicule, voiles de lumière orange, et le dateur qui affiche le rang." },
  { id: "graffiti-2027", name: "Pochoir", start: "2027-08-02", blurb: "Le perso bombé au pochoir sur un mur de béton, en noir et une couleur de bombe, avec ses coulures." },
  { id: "photomaton-2027", name: "Étoiles filantes", start: "2027-08-09", blurb: "Le perso sous une nuit d’août, au pic des Perséides : les étoiles filantes jaillissent toutes du même point du ciel." },
  { id: "riso-2027", name: "Lucioles", start: "2027-08-16", blurb: "Un soir d’été à l’heure bleue : les lucioles flottent autour du perso et, de temps en temps, s’allument toutes ensemble." },
  { id: "rpg-2027", name: "Matsuri", start: "2027-08-23", blurb: "Une fête d’été japonaise : les lanternes de papier s’allument au-dessus du perso et se balancent quand le vent passe." },
  { id: "cassette-2027", name: "Fanzine punk", start: "2027-08-30", blurb: "Une page de fanzine punk faite à la photocopieuse : le perso en noir sur papier jaune fluo, le nom en lettres découpées." },
  { id: "tableau-2027", name: "Tableau noir", start: "2027-09-06", blurb: "La semaine de la rentrée : le perso dessiné à la craie sur le tableau, son nom écrit dessous et son rang entouré comme une note." },
  { id: "metro-2027", name: "Miroir d'eau", start: "2027-09-13", blurb: "Le perso se reflète dans une nappe d’eau immobile, son nom posé sur la ligne d’eau ; des gouttes y ouvrent des ronds." },
  { id: "encre-2027", name: "Encre et aquarelle", start: "2027-09-20", blurb: "Le perso peint à l’aquarelle et cerné à l’encre de Chine, signé au pinceau ; une goutte d’encre vient fleurir dans le coin." },
  { id: "fiche-2027", name: "Impressionnisme", start: "2027-09-27", blurb: "Le perso peint à l’huile par touches de pinceau, signé par le peintre ; des taches de soleil passent à travers le feuillage." },
  { id: "vitrail-2027", name: "Gothique", start: "2027-10-04", blurb: "La galerie des gargouilles d'une cathédrale, la nuit. Arc brisé, vitraux en losanges, et deux bêtes de pierre qui se réveillent." },
  { id: "azulejo-2027", name: "Ambre", start: "2027-10-11", blurb: "Le perso pris dans l’ambre avec des bulles et un moustique fossile ; une lampe passe derrière la pierre et l’illumine." },
  { id: "origami-2027", name: "Mignon", start: "2027-10-18", blurb: "Un chat-nuage couché au pied de la carte porte le nom sur son ventre ; caresse-le, il ronronne et des cœurs jaillissent." },
  { id: "halloween-2027", name: "Halloween", start: "2027-10-25", blurb: "Tout est dans le noir : ta souris est la lampe torche. Dans l’ombre, des yeux te regardent, et la pile va lâcher." },
  { id: "billet-2027", name: "Billet de banque", start: "2027-11-01", blurb: "Le perso gravé en taille-douce sur un billet de la Banque de Rakama ; une lampe UV passe et révèle les fibres cachées." },
  { id: "broderie-2027", name: "Point de croix", start: "2027-11-08", blurb: "Le perso brodé au point de croix sur une toile, fil par fil ; une aiguille rebrode la frise de cœurs au fil rouge." },
  { id: "annees-folles-2027", name: "Verre de Lalique", start: "2027-11-15", blurb: "Le perso en bas-relief dans un verre opalescent, entre des plumes de paon ; la lampe du socle passe de l’ambre au rose puis au vert d’eau." },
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
