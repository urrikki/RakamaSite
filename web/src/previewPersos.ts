// Persos d'essai de la page Avis. Une carte se juge sur trois images tres differentes :
// une sombre, une claire et une coloree. La liste est fixe pour que les deux joueurs
// notent la meme chose.

export interface Perso {
  name: string;
  anime: string;
  image: string;
}

const DARK: Perso[] = [
  { name: "Levi", anime: "Shingeki no Kyojin", image: "https://s4.anilist.co/file/anilistcdn/character/large/b45627-CR68RyZmddGG.png" },
  { name: "Eren Yeager", anime: "Shingeki no Kyojin", image: "https://s4.anilist.co/file/anilistcdn/character/large/b40882-dsj7IP943WFF.jpg" },
  { name: "Lelouch Lamperouge", anime: "Code Geass: Hangyaku no Lelouch", image: "https://s4.anilist.co/file/anilistcdn/character/large/b417-gVLmIJu9phcK.png" },
  { name: "L Lawliet", anime: "DEATH NOTE", image: "https://s4.anilist.co/file/anilistcdn/character/large/b71-1W4panC53vfs.png" },
  { name: "Mikasa Ackerman", anime: "Shingeki no Kyojin", image: "https://s4.anilist.co/file/anilistcdn/character/large/b40881-F3gr1PkreDvj.png" },
  { name: "Kurisu Makise", anime: "Steins;Gate", image: "https://s4.anilist.co/file/anilistcdn/character/large/b34470-Jw2LXZBL5R8i.png" },
  { name: "Itachi Uchiha", anime: "NARUTO", image: "https://s4.anilist.co/file/anilistcdn/character/large/b14-9Kb1E5oel1ke.png" },
  { name: "Rintarou Okabe", anime: "Steins;Gate", image: "https://s4.anilist.co/file/anilistcdn/character/large/b35252-DY9TW6pusqeh.png" },
];

const LIGHT: Perso[] = [
  { name: "Killua Zoldyck", anime: "HUNTER×HUNTER (2011)", image: "https://s4.anilist.co/file/anilistcdn/character/large/b27-Z5O02kQUydpT.jpg" },
  { name: "Emilia", anime: "Re:Zero kara Hajimeru Isekai Seikatsu", image: "https://s4.anilist.co/file/anilistcdn/character/large/b88572-IzTwXEHSobRs.jpg" },
  { name: "Ken Kaneki", anime: "Tokyo Ghoul", image: "https://s4.anilist.co/file/anilistcdn/character/large/b87275-mb13EWZBdbh3.png" },
  { name: "Frieren", anime: "Sousou no Frieren", image: "https://s4.anilist.co/file/anilistcdn/character/large/b176754-PCnpqIOkjhFk.png" },
  { name: "Mai Sakurajima", anime: "Seishun Buta Yarou wa Bunny Girl Senpai no Yume wo Minai", image: "https://s4.anilist.co/file/anilistcdn/character/large/b127222-Jh5hhP7vZ7s1.png" },
  { name: "Maomao", anime: "Kusuriya no Hitorigoto", image: "https://s4.anilist.co/file/anilistcdn/character/large/b126824-MqsCncTO1qpv.png" },
  { name: "Kakashi Hatake", anime: "NARUTO", image: "https://s4.anilist.co/file/anilistcdn/character/large/b85-mkVBh2yjxjmx.png" },
  { name: "Guts", anime: "Berserk", image: "https://s4.anilist.co/file/anilistcdn/character/large/b422-XTaiTuvRohsV.png" },
];

const VIVID: Perso[] = [
  { name: "Luffy Monkey", anime: "ONE PIECE", image: "https://s4.anilist.co/file/anilistcdn/character/large/b40-MNypXsxSRb1R.png" },
  { name: "Satoru Gojou", anime: "Jujutsu Kaisen", image: "https://s4.anilist.co/file/anilistcdn/character/large/b127691-9zqh1xpIubn7.png" },
  { name: "Zoro Roronoa", anime: "ONE PIECE", image: "https://s4.anilist.co/file/anilistcdn/character/large/b62-S7oAeA9WInjV.png" },
  { name: "Makima", anime: "Chainsaw Man", image: "https://s4.anilist.co/file/anilistcdn/character/large/b137080-UHcynYNjb5ZU.png" },
  { name: "Denji", anime: "Chainsaw Man", image: "https://s4.anilist.co/file/anilistcdn/character/large/b130102-FO1VHNnEnLlB.png" },
  { name: "Yuuji Itadori", anime: "Jujutsu Kaisen", image: "https://s4.anilist.co/file/anilistcdn/character/large/b127212-FVm2tD0erQ5B.png" },
  { name: "Thorfinn Karlsefni", anime: "VINLAND SAGA", image: "https://s4.anilist.co/file/anilistcdn/character/large/b10138-zOPrka0ddZOR.png" },
  { name: "Arataka Reigen", anime: "Mob Psycho 100", image: "https://s4.anilist.co/file/anilistcdn/character/large/b89334-OPj1hCzvrt7X.png" },
];

/** Semaines dont les packs ne donnent que des persos feminins : la page Avis montre des persos feminins */
const FEMALE: Perso[] = [DARK[4], LIGHT[4], VIVID[3]];
const ONLY_FEMALE = new Set(["origami-2027"]);

/** Les trois persos de la carte n° i : toujours sombre, clair, colore */
export const persosFor = (i: number, eventId?: string): Perso[] =>
  eventId && ONLY_FEMALE.has(eventId) ? FEMALE : [DARK[i % 8], LIGHT[(i * 3) % 8], VIVID[(i * 5) % 8]];
