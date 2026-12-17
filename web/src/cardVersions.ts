// Derniere refonte de chaque carte d'evenement, pour la page Avis :
// - une note donnee avant ce jour parle d'une carte qui n'existe plus, elle ne compte pas ;
//   l'heure est facultative : elle sert quand la carte est refaite le jour meme de ses notes ;
// - le nom est celui de la carte affichee, meme si l'API n'a pas encore ete redeployee.
// - aNoter : Claude attend les notes de cette version ; la carte va dans l'onglet « A noter »
//   et le bouton « Copier pour Claude » ne copie qu'elles. publie.cjs l'allume a chaque refonte
//   et l'eteint sur les cartes deja notees quand il publie la serie suivante.
// - accepte : Urrikki a declare la carte finie meme sans 4 chez les deux ; elle va dans
//   l'onglet « Acceptees ».
// A mettre a jour a chaque refonte (publie.cjs du skill cartes-evenement le fait).

export const CARD_VERSIONS: Record<string, { name: string; since: string; aNoter?: boolean; accepte?: boolean }> = {
  "thanksgiving-2026": { name: "Forêt d'automne", since: "2026-12-09" },
  "pixel-2026": { name: "Vaporwave", since: "2026-12-13T12:18:00", accepte: true },
  "nouvel-an-2027": { name: "Nouvel An 2027", since: "2026-12-14T10:40:00", accepte: true },
  "epiphanie-2027": { name: "Quinte royale", since: "2026-12-16T12:42:00" },
  "ticket-2027": { name: "Tome de manga", since: "2026-12-13T21:28:00" },
  "chandeleur-2027": { name: "Coup spécial", since: "2026-12-17T10:45:00", aNoter: true },
  "manga-2027": { name: "Film noir", since: "2026-12-10" },
  "pellicule-2027": { name: "Risographie", since: "2026-12-16T12:43:00" },
  "tarot-2027": { name: "Profil", since: "2026-12-16T11:57:00" },
  "blueprint-2027": { name: "Timbre-poste", since: "2026-12-13T12:48:00" },
  "aquarelle-2027": { name: "Serre botanique", since: "2026-12-14T11:45:00" },
  "paques-2027": { name: "Pâques", since: "2026-12-16T10:21:00" },
  "versus-2027": { name: "Arène", since: "2026-12-11" },
  "timbre-2027": { name: "Puzzle", since: "2026-12-17T10:32:00", aNoter: true },
  "thermique-2027": { name: "Thermique", since: "2026-12-17T10:33:00", aNoter: true },
  "journal-2027": { name: "Une de magazine", since: "2026-12-11" },
  "kintsugi-2027": { name: "Piscine", since: "2026-12-17T10:49:00", aNoter: true },
  "comics-2027": { name: "Comics", since: "2026-12-17T10:35:00", aNoter: true },
  "hublot-2027": { name: "Brasier", since: "2026-12-16T10:21:00" },
  "bureau-2027": { name: "Fenêtre de statut", since: "2026-12-16T11:44:00" },
  "wanted-2027": { name: "Avis de recherche", since: "2026-12-14T22:36:00" },
  "vinyle-2027": { name: "Jaquette", since: "2026-12-16T11:59:00" },
  "atlas-2027": { name: "Céleste", since: "2026-12-13T13:28:00" },
  "cahier-2027": { name: "Évolution", since: "2026-12-17T10:30:00", aNoter: true },
  "fete-de-la-musique-2027": { name: "Puissance max", since: "2026-12-17T10:39:00", aNoter: true },
  "synthwave-2027": { name: "Heure dorée", since: "2026-12-17T10:42:00", aNoter: true },
  "passeport-2027": { name: "Bonus de connexion", since: "2026-12-16T12:00:00" },
  "14-juillet-2027": { name: "Clap", since: "2026-12-16T12:39:00" },
  "carte-a-jouer-2027": { name: "Pick up", since: "2026-12-16T11:55:00" },
  "radio-2027": { name: "Écran titre", since: "2026-12-16T10:22:00" },
  "graffiti-2027": { name: "Continue ?", since: "2026-12-16T11:48:00" },
  "photomaton-2027": { name: "Cinq étoiles", since: "2026-12-13T20:48:00" },
  "riso-2027": { name: "Visual novel", since: "2026-12-15T11:05:00" },
  "rpg-2027": { name: "Boss final", since: "2026-12-15T23:36:00" },
  "cassette-2027": { name: "Fanzine punk", since: "2026-12-14T11:45:00" },
  "tableau-2027": { name: "Tableau noir", since: "2026-12-13T16:48:00" },
  "metro-2027": { name: "Carte de joueur", since: "2026-12-16T12:37:00" },
  "encre-2027": { name: "Carte gradée", since: "2026-12-16T12:22:00" },
  "fiche-2027": { name: "Victoire", since: "2026-12-16T11:07:00" },
  "vitrail-2027": { name: "À suivre", since: "2026-12-17T10:34:00", aNoter: true },
  "azulejo-2027": { name: "Sélection", since: "2026-12-16T11:52:00" },
  "origami-2027": { name: "Mignon", since: "2026-12-14T10:55:00" },
  "halloween-2027": { name: "Halloween", since: "2026-12-12" },
  "billet-2027": { name: "Succès débloqué", since: "2026-12-16T12:20:00" },
  "broderie-2027": { name: "Dédicace", since: "2026-12-16T12:07:00" },
  "annees-folles-2027": { name: "K.O.", since: "2026-12-16T12:30:00" },
  "noel-2026": { name: "Noël", since: "2026-12-14T10:40:00" },
  "estampe-2027": { name: "Laque japonaise", since: "2026-12-14T11:08:00" },
  "neon-2027": { name: "Flash info", since: "2026-12-13T12:37:00" },
  "saint-valentin-2027": { name: "Saint-Valentin", since: "2026-12-13T11:34:00" },
  "polaroid-2026": { name: "Instantané", since: "2026-12-15T11:12:00" },
};
