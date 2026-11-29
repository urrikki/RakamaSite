import { db, tx } from "./db.ts";
import { anilist, randomPopularAnime, quizExtra, type AniAnime, type QuizExtra } from "./anilist.ts";
import { parisDay } from "./events.ts";
import { QUIZ_POINTS, QUIZ_TRIES_PER_STAGE } from "./config.ts";
import { addPoints } from "./points.ts";
import { GameError } from "./gacha.ts";

// ─────────────────────────────────────────────
// Quiz quotidien : meme anime pour tout le monde, mais chacun joue seul.
// 4 indices. Moins on en utilise, plus on gagne de points (100 / 60 / 30 / 10).
// 3 essais par indice ; apres 3 erreurs on passe a l'indice suivant.
// ─────────────────────────────────────────────

const STAGES = 4;

export type QuizAnime = AniAnime & { extra?: QuizExtra };

const dayLocks = new Map<string, Promise<QuizAnime>>();
// Si AniList ne repond pas, on attend 1 min avant de retenter (pas de rafale d'appels)
let failUntil = 0;
const extraLocks = new Map<string, Promise<QuizAnime>>();

/** Ajoute (une seule fois) le synopsis long et les noms des persos a l'anime du jour. */
async function withExtra(day: string, a: QuizAnime): Promise<QuizAnime> {
  if (a.extra) return a;
  if (!extraLocks.has(day)) {
    extraLocks.set(
      day,
      (async () => {
        try {
          const extra = await quizExtra(a.id);
          const full = { ...a, extra };
          db.prepare("UPDATE quiz_days SET data = ? WHERE day = ?").run(JSON.stringify(full), day);
          return full;
        } catch {
          return a; // on reessaiera au prochain appel
        } finally {
          extraLocks.delete(day);
        }
      })(),
    );
  }
  return extraLocks.get(day)!;
}

export async function animeOfDay(day = parisDay()): Promise<QuizAnime> {
  const row = db.prepare("SELECT data FROM quiz_days WHERE day = ?").get(day) as { data: string } | undefined;
  if (row) return withExtra(day, JSON.parse(row.data));
  if (!dayLocks.has(day)) {
    if (Date.now() < failUntil) throw new GameError("Le quiz du jour se prépare encore. Réessaie dans une minute.", 503);
    dayLocks.set(
      day,
      (async () => {
        try {
          const used = new Set(
            (db.prepare("SELECT anime_id FROM quiz_days").all() as { anime_id: number }[]).map((r) => r.anime_id),
          );
          const anime = await randomPopularAnime(used);
          db.prepare("INSERT OR IGNORE INTO quiz_days (day, anime_id, data) VALUES (?, ?, ?)").run(
            day,
            anime.id,
            JSON.stringify(anime),
          );
          return await withExtra(day, anime);
        } catch (e) {
          failUntil = Date.now() + 60_000;
          throw e;
        } finally {
          dayLocks.delete(day);
        }
      })(),
    );
  }
  return dayLocks.get(day)!;
}

interface Progress {
  stage: number;
  wrong: number;
  status: "playing" | "won" | "lost";
  points: number;
  guesses: { text: string; stage: number; ok: boolean }[];
}

function getProgress(userId: string, day: string): Progress {
  const row = db.prepare("SELECT * FROM quiz_progress WHERE user_id = ? AND day = ?").get(userId, day) as
    | { stage: number; wrong: number; status: Progress["status"]; points: number; guesses: string }
    | undefined;
  if (!row) return { stage: 1, wrong: 0, status: "playing", points: 0, guesses: [] };
  return { ...row, guesses: JSON.parse(row.guesses) };
}

function saveProgress(userId: string, day: string, p: Progress) {
  db.prepare(
    `INSERT INTO quiz_progress (user_id, day, stage, wrong, status, points, guesses) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, day) DO UPDATE SET stage = excluded.stage, wrong = excluded.wrong, status = excluded.status,
       points = excluded.points, guesses = excluded.guesses`,
  ).run(userId, day, p.stage, p.wrong, p.status, p.points, JSON.stringify(p.guesses));
}

// ── Nettoyage du synopsis : on prend le plus long (MAL ou AniList),
// on masque les titres (▇▇▇▇) et les noms des persos (▒▒▒)
const TITLE_MASK = "▇▇▇▇";
const NAME_MASK = "▒▒▒";

function stripMarkup(desc: string | null | undefined): string {
  return (desc ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\[Written by MAL Rewrite\]/gi, "")
    .replace(/\((Source|Sources)\s*:.*?\)/gi, "")
    .replace(/^\s*(Source|Note)\s*:.*$/gim, "")
    .replace(/\r/g, "")
    // Listes d'episodes speciaux, notes de fin : on coupe tout ce qui suit
    .replace(/\n\s*[*(]?\s*(This includes|Includes|Notes?\b|Episode \d+ is)[\s\S]*$/i, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Regex « mot entier » qui marche aussi avec les lettres accentuees. */
function wordRe(w: string, flags: string) {
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(w)}(?![\\p{L}\\p{N}])`, flags + "u");
}

export function cleanSynopsis(a: QuizAnime): string {
  const ani = stripMarkup(a.description);
  const mal = stripMarkup(a.extra?.longSynopsis);
  let d = (mal.length > ani.length ? mal : ani) || "Aucun synopsis.";

  // Titres : phrase entiere puis chaque mot distinctif (insensible a la casse)
  const titles = [a.title.romaji, a.title.english, a.title.native, ...a.synonyms].filter(Boolean) as string[];
  titles.sort((x, y) => y.length - x.length);
  for (const t of titles) {
    // Titres courts (« OP », « AoT ») : casse exacte, sinon on masque des bouts de mots
    if (t.length >= 2) d = d.replace(wordRe(t, t.length <= 4 ? "g" : "gi"), TITLE_MASK);
  }
  for (const t of titles) {
    for (const w of t.split(/[\s:!?.,\-–—()[\]'"]+/)) {
      if (w.length > 3 && !COMMON_WORDS.has(w.toLowerCase())) d = d.replace(wordRe(w, "gi"), TITLE_MASK);
    }
  }

  // Noms des persos : noms complets puis chaque morceau. Sensible a la casse,
  // pour ne pas masquer « light » quand le perso s'appelle Light.
  const parts = new Set<string>();
  for (const n of a.extra?.charNames ?? []) {
    parts.add(n);
    for (const w of n.split(/[\s.·・"()]+/)) parts.add(w);
  }
  // On ne garde que les morceaux qui ressemblent a un nom propre : majuscule
  // (ou ecriture japonaise), pas un mot anglais courant. Un nom d'une seule
  // lettre (ex. « L ») est masque seulement si c'est le nom complet du perso.
  const whole = new Set(a.extra?.charNames ?? []);
  const looksLikeName = (w: string) =>
    (/^\p{Lu}/u.test(w) || /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(w)) &&
    // « Light » (Death Note) est un mot courant mais aussi un prenom complet : on le masque
    (whole.has(w) || !NAME_STOP.has(w.toLowerCase()));
  const sorted = [...parts]
    .filter((w) => (w.length >= 2 || (whole.has(w) && /^\p{Lu}$/u.test(w))) && looksLikeName(w))
    .sort((x, y) => y.length - x.length);
  for (const w of sorted) {
    d = d.replace(wordRe(w, "g"), NAME_MASK);
    if (w.length > 2) d = d.replace(wordRe(w.toUpperCase(), "g"), NAME_MASK);
  }
  // « ▒▒▒ ▒▒▒ » -> « ▒▒▒ » pour ne pas trahir la longueur des noms
  d = d.replace(new RegExp(`${NAME_MASK}(?:[\\s.]+${NAME_MASK})+`, "g"), NAME_MASK);
  d = d.replace(new RegExp(`${TITLE_MASK}(?:[\\s:]+${TITLE_MASK})+`, "g"), TITLE_MASK);

  return d.length > 2600 ? d.slice(0, 2597) + "…" : d;
}

const COMMON_WORDS = new Set(["with", "from", "that", "this", "have", "season", "part", "the", "and", "your", "into", "world"]);
// Morceaux de noms qu'on ne masque pas (titres, mots trop courants)
const NAME_STOP = new Set(
  (
    "the of no mr mrs ms dr sir king queen lord lady god man girl boy he she it in on to an as at by is or be do if so " +
    "up we me my jr sr a and for from with his her their its one two three first second last new old young little big " +
    "great grand dark light black white red blue green gold golden silver iron steel blood death life world sea sky " +
    "fire water wind earth star moon sun day night time captain commander general master miss mister doctor professor " +
    "teacher father mother brother sister uncle aunt prince princess emperor empress hero demon devil angel ghost " +
    "monster beast dragon knight witch saint pirate ninja samurai detective police student school club team"
  ).split(" "),
);

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ── Comparaison des titres (on ignore saisons / parties / ponctuation)
export function baseTitle(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\b(season|saison|part|cour)\s*\d+\b/g, " ")
    .replace(/\b\d+(st|nd|rd|th)\s+(season|part|cour)\b/g, " ")
    .replace(/\b(the\s+)?(final|second|third|2nd|3rd)\s+season\b/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+\d+$/g, "")
    .trim();
}

function matchesTitles(a: AniAnime, titles: string[]): boolean {
  const targets = new Set(
    [a.title.romaji, a.title.english, a.title.native, ...a.synonyms].map(baseTitle).filter((t) => t.length >= 2),
  );
  return titles.map(baseTitle).some((g) => g.length >= 2 && targets.has(g));
}

// Titres d'un anime choisi dans l'autocompletion : relus chez AniList par le serveur,
// jamais envoyes par le client (sinon on pourrait proposer mille titres d'un coup).
const titleCache = new Map<number, string[]>();
async function mediaTitles(id: number): Promise<string[]> {
  const hit = titleCache.get(id);
  if (hit) return hit;
  try {
    const d = await anilist<{
      Media: { title: { romaji: string | null; english: string | null; native: string | null }; synonyms: string[] } | null;
    }>("query($id:Int){Media(id:$id,type:ANIME){title{romaji english native} synonyms}}", { id });
    const m = d.Media;
    const titles = m ? ([m.title.romaji, m.title.english, m.title.native, ...m.synonyms].filter(Boolean) as string[]) : [];
    if (titleCache.size > 500) titleCache.clear();
    titleCache.set(id, titles);
    return titles;
  } catch {
    return [];
  }
}

/** Couverture de l'indice flou, servie par l'API : son URL ne contient plus l'id AniList. */
export function quizCoverSource(day: string): string | null {
  const row = db.prepare("SELECT data FROM quiz_days WHERE day = ?").get(day) as { data: string } | undefined;
  if (!row) return null;
  const a = JSON.parse(row.data) as QuizAnime;
  return a.coverImage.large ?? a.coverImage.extraLarge ?? null;
}

// ── Serie de quiz gagnes (jours consecutifs) et resultat du jour des autres joueurs
function prevDay(d: string): string {
  return new Date(Date.parse(d + "T12:00:00Z") - 86_400_000).toISOString().slice(0, 10);
}

export function quizStreak(userId: string, today = parisDay()): number {
  const rows = db.prepare("SELECT day, status FROM quiz_progress WHERE user_id = ?").all(userId) as {
    day: string;
    status: string;
  }[];
  const won = new Set(rows.filter((r) => r.status === "won").map((r) => r.day));
  if (rows.find((r) => r.day === today)?.status === "lost") return 0;
  // Quiz du jour pas encore fini : la serie court toujours depuis hier
  let d = won.has(today) ? today : prevDay(today);
  let n = 0;
  while (won.has(d)) {
    n++;
    d = prevDay(d);
  }
  return n;
}

export function quizToday(userId: string, day = parisDay()): { status: "none" | Progress["status"]; points: number } {
  const row = db.prepare("SELECT status, points FROM quiz_progress WHERE user_id = ? AND day = ?").get(userId, day) as
    | { status: Progress["status"]; points: number }
    | undefined;
  return { status: row?.status ?? "none", points: row?.points ?? 0 };
}

function othersToday(userId: string, day: string, iAmDone: boolean) {
  const rows = db
    .prepare(
      "SELECT u.id, u.display_name AS name, q.status, q.points, q.stage FROM users u " +
        "LEFT JOIN quiz_progress q ON q.user_id = u.id AND q.day = ? WHERE u.id != ?",
    )
    .all(day, userId) as { id: string; name: string; status: Progress["status"] | null; points: number | null; stage: number | null }[];
  // Le score des autres n'est montre qu'une fois son propre quiz termine (pas d'indice gratuit)
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    status: r.status ?? "none",
    points: iAmDone ? (r.points ?? 0) : null,
    stage: iAmDone ? r.stage : null,
    streak: quizStreak(r.id, day),
  }));
}

function fullState(userId: string, day: string, a: QuizAnime, p: Progress) {
  return { day, ...view(a, p, day), streak: quizStreak(userId, day), others: othersToday(userId, day, p.status !== "playing") };
}

// ── Etat envoye au client : on ne revele que les indices debloques
function view(a: QuizAnime, p: Progress, day: string) {
  const finished = p.status !== "playing";
  const stage = finished ? STAGES : p.stage;
  const studios = a.studios.nodes.filter((s) => s.isAnimationStudio).map((s) => s.name);
  return {
    status: p.status,
    stage: p.stage,
    wrong: p.wrong,
    triesPerStage: QUIZ_TRIES_PER_STAGE,
    points: p.points,
    pointsTable: QUIZ_POINTS,
    potential: p.status === "playing" ? QUIZ_POINTS[p.stage - 1] : 0,
    guesses: p.guesses,
    hints: {
      info: {
        genres: a.genres,
        tags: a.tags
          .filter((t) => !t.isMediaSpoiler && t.rank >= 60)
          .sort((x, y) => y.rank - x.rank)
          .slice(0, 8)
          .map((t) => t.name),
        format: a.format,
        episodes: a.episodes,
        duration: a.duration,
        season: a.season,
        year: a.seasonYear,
        studios,
        popularity: a.popularity,
        score: a.averageScore,
      },
      synopsis: stage >= 2 ? cleanSynopsis(a) : null,
      coverBlurred: stage === 3 && !finished ? `/api/quiz-cover/${day}` : null,
      cover: stage >= 4 ? a.coverImage.extraLarge ?? a.coverImage.large : null,
      firstLetter: stage >= 4 ? (a.title.english ?? a.title.romaji).trim()[0]?.toUpperCase() ?? null : null,
      color: a.coverImage.color,
    },
    answer: finished
      ? {
          id: a.id,
          romaji: a.title.romaji,
          english: a.title.english,
          native: a.title.native,
          banner: a.bannerImage,
          cover: a.coverImage.extraLarge ?? a.coverImage.large,
          url: a.siteUrl,
          trailer: a.trailer?.site === "youtube" ? `https://www.youtube.com/watch?v=${a.trailer.id}` : null,
        }
      : null,
  };
}

export async function quizState(userId: string) {
  const day = parisDay();
  const a = await animeOfDay(day);
  return fullState(userId, day, a, getProgress(userId, day));
}

export async function quizGuess(userId: string, guess: { id?: number; text: string }) {
  const day = parisDay();
  const a = await animeOfDay(day);
  const text = guess.text.trim().slice(0, 120);
  if (!text) throw new GameError("Réponse vide.");
  if (getProgress(userId, day).status !== "playing") throw new GameError("Le quiz du jour est déjà terminé.");
  // Un seul titre tapé, ou l'anime choisi dans la liste (ses titres sont relus chez AniList)
  let ok = guess.id === a.id;
  if (!ok) ok = matchesTitles(a, guess.id ? [text, ...(await mediaTitles(guess.id))] : [text]);
  return tx(() => {
    const p = getProgress(userId, day);
    if (p.status !== "playing") throw new GameError("Le quiz du jour est déjà terminé.");
    p.guesses.push({ text, stage: p.stage, ok });
    if (ok) {
      p.status = "won";
      p.points = QUIZ_POINTS[p.stage - 1];
      addPoints(userId, p.points);
    } else {
      p.wrong++;
      if (p.wrong >= QUIZ_TRIES_PER_STAGE) advance(p);
    }
    saveProgress(userId, day, p);
    return { correct: ok, ...fullState(userId, day, a, p) };
  });
}

export async function quizSkip(userId: string) {
  const day = parisDay();
  const a = await animeOfDay(day);
  return tx(() => {
    const p = getProgress(userId, day);
    if (p.status !== "playing") throw new GameError("Le quiz du jour est déjà terminé.");
    advance(p);
    saveProgress(userId, day, p);
    return fullState(userId, day, a, p);
  });
}

function advance(p: Progress) {
  if (p.stage >= STAGES) {
    p.status = "lost";
  } else {
    p.stage++;
    p.wrong = 0;
  }
}
