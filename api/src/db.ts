import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { CardKind, Rarity } from "./config.ts";

// Sur Railway, DATA_DIR pointe sur le volume monte (ex: /data)
const DATA_DIR = process.env.DATA_DIR ?? resolve(import.meta.dirname, "../data");
export const DB_PATH = resolve(DATA_DIR, "rakama.sqlite");
mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id             TEXT PRIMARY KEY,
  discord_id     TEXT,
  display_name   TEXT NOT NULL,
  password_hash  TEXT,
  points         INTEGER NOT NULL DEFAULT 0,
  accrual_since  INTEGER NOT NULL,
  pity           INTEGER NOT NULL DEFAULT 0,
  packs_opened   INTEGER NOT NULL DEFAULT 0,
  cards_pulled   INTEGER NOT NULL DEFAULT 0,
  showcase       TEXT NOT NULL DEFAULT '[]',
  created_at     INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS cards (
  uid          TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  char_id      INTEGER NOT NULL,
  name         TEXT NOT NULL,
  anime        TEXT NOT NULL DEFAULT '',
  image_url    TEXT NOT NULL,
  kind         TEXT NOT NULL,            -- normal | event | legacy
  rarity       TEXT,                     -- null pour event / legacy
  fav_rank     INTEGER,                  -- rang AniList fige au moment du drop
  rank_source  TEXT NOT NULL DEFAULT 'drop', -- drop | migration
  event_id     TEXT,
  origin       TEXT NOT NULL,            -- pack | pity | recycle | fusion | event | discord
  obtained_at  INTEGER,                  -- null = obtenue sur Discord (date inconnue)
  favorite     INTEGER NOT NULL DEFAULT 0,
  legacy_rarity TEXT                     -- rarete d'origine des cartes Archives (info seulement)
);
CREATE INDEX IF NOT EXISTS cards_user ON cards(user_id);

CREATE TABLE IF NOT EXISTS event_claims (
  user_id   TEXT NOT NULL REFERENCES users(id),
  event_id  TEXT NOT NULL,
  opened    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS char_pages (
  page        INTEGER PRIMARY KEY,
  fetched_at  INTEGER NOT NULL,
  data        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_days (
  day       TEXT PRIMARY KEY,
  anime_id  INTEGER NOT NULL,
  data      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id  TEXT NOT NULL REFERENCES users(id),
  type     TEXT NOT NULL,             -- pull | fusion | event
  data     TEXT NOT NULL,             -- instantane de la carte (JSON)
  at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS activity_at ON activity(at);

CREATE TABLE IF NOT EXISTS quiz_progress (
  user_id   TEXT NOT NULL REFERENCES users(id),
  day       TEXT NOT NULL,
  stage     INTEGER NOT NULL DEFAULT 1,
  wrong     INTEGER NOT NULL DEFAULT 0,
  status    TEXT NOT NULL DEFAULT 'playing', -- playing | won | lost
  points    INTEGER NOT NULL DEFAULT 0,
  guesses   TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (user_id, day)
);
`);

// ── Migrations legeres : colonnes ajoutees apres la creation des tables
function addColumn(table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
// Incremente a chaque changement de mot de passe : invalide les anciens jetons
addColumn("users", "token_version", "INTEGER NOT NULL DEFAULT 0");
// Debut de la visite precedente (recapitulatif « depuis ta derniere visite »)
addColumn("users", "last_seen", "INTEGER");
// Cartes evenement : numero du pack dans la semaine (1 a 7), pour la serie J1-J7
addColumn("cards", "ev_day", "INTEGER");
// UR / MYTH : style de cadre choisi par le joueur (null = gothique)
addColumn("cards", "skin", "TEXT");
// Recadrage de l'image choisi par le joueur : "dx,dy,zoom" (decalage en % de la fenetre, zoom 0.5 a 3)
addColumn("cards", "framing", "TEXT");
// Packs offerts (anniversaire, Noel) : ouverts avant de payer en points
addColumn("users", "free_packs", "INTEGER NOT NULL DEFAULT 0");
// Avis des joueurs sur le design des cartes (evenements et styles UR / MYTH), pour les refaire
db.exec("CREATE TABLE IF NOT EXISTS ratings (user_id TEXT NOT NULL REFERENCES users(id), item_id TEXT NOT NULL, stars INTEGER NOT NULL, comment TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, item_id))");
// Cadeaux deja recuperes (une ligne par joueur et par cadeau, ex. « birthday-2027 »)
db.exec("CREATE TABLE IF NOT EXISTS gifts (user_id TEXT NOT NULL REFERENCES users(id), gift_key TEXT NOT NULL, claimed_at INTEGER NOT NULL, PRIMARY KEY (user_id, gift_key))");
db.exec("CREATE INDEX IF NOT EXISTS cards_user_kind ON cards(user_id, kind, rarity)");
db.exec("CREATE INDEX IF NOT EXISTS quiz_progress_day ON quiz_progress(day)");

// ── Operations ponctuelles sur les donnees, jouees une seule fois (cle notee dans meta)
db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, done_at INTEGER NOT NULL)");
function once(key: string, fn: () => void) {
  if (db.prepare("SELECT 1 FROM meta WHERE key = ?").get(key)) return;
  tx(() => {
    fn();
    db.prepare("INSERT INTO meta (key, done_at) VALUES (?, ?)").run(key, Date.now());
  });
}
// 2026-12-06 : les 2 premieres semaines ont change de theme (Foret d'automne, Grimoire) :
// leurs 7 packs redeviennent ouvrables, les cartes deja obtenues restent.
once("repull-thanksgiving-polaroid-2026", () => {
  db.prepare("UPDATE event_claims SET opened = 0 WHERE event_id IN ('thanksgiving-2026', 'polaroid-2026')").run();
});
// 2026-12-07 : 36 cartes d'evenement refaites d'apres les avis. Leurs anciennes notes
// passent dans ratings_archive (pour comparer avant / apres) et sont a refaire.
db.exec("CREATE TABLE IF NOT EXISTS ratings_archive (user_id TEXT NOT NULL, item_id TEXT NOT NULL, stars INTEGER NOT NULL, comment TEXT NOT NULL, updated_at INTEGER NOT NULL, archived_at INTEGER NOT NULL, reason TEXT NOT NULL)");
const REDONE_2026_12_07 = [
  "thanksgiving-2026", "givre-2026", "pixel-2026", "noel-2026", "epiphanie-2027", "neon-2027", "chandeleur-2027",
  "manga-2027", "aquarelle-2027", "timbre-2027", "thermique-2027", "journal-2027", "hublot-2027", "bureau-2027",
  "wanted-2027", "vinyle-2027", "cahier-2027", "synthwave-2027", "passeport-2027", "14-juillet-2027",
  "carte-a-jouer-2027", "radio-2027", "graffiti-2027", "photomaton-2027", "riso-2027", "rpg-2027", "cassette-2027",
  "tableau-2027", "metro-2027", "encre-2027", "azulejo-2027", "origami-2027", "halloween-2027", "billet-2027",
  "broderie-2027", "annees-folles-2027",
];
once("ratings-reset-redone-2026-12-07", () => {
  const marks = REDONE_2026_12_07.map(() => "?").join(", ");
  db.prepare(
    `INSERT INTO ratings_archive (user_id, item_id, stars, comment, updated_at, archived_at, reason)
     SELECT user_id, item_id, stars, comment, updated_at, ?, 'carte refaite 2026-12-07' FROM ratings WHERE item_id IN (${marks})`,
  ).run(Date.now(), ...REDONE_2026_12_07);
  db.prepare(`DELETE FROM ratings WHERE item_id IN (${marks})`).run(...REDONE_2026_12_07);
});
// 2026-12-08 : refonte totale, chaque carte a sa propre composition. Seules restent
// Palais de glace, Borne d'arcade, Noel, Tresor des rois et Art nouveau ; les 47 autres
// cartes d'evenement (dont les 4 qui reprennent les anciens styles Neon, Celeste,
// gothique et Mignon) sont a noter de nouveau.
const KEPT_2026_12_08 = new Set(["givre-2026", "pixel-2026", "noel-2026", "epiphanie-2027", "tarot-2027"]);
once("ratings-reset-redone-2026-12-08", () => {
  const ids = (db.prepare("SELECT DISTINCT item_id FROM ratings").all() as { item_id: string }[])
    .map((r) => r.item_id)
    .filter((id) => /-20\d\d$/.test(id) && !KEPT_2026_12_08.has(id));
  if (!ids.length) return;
  const marks = ids.map(() => "?").join(", ");
  db.prepare(
    `INSERT INTO ratings_archive (user_id, item_id, stars, comment, updated_at, archived_at, reason)
     SELECT user_id, item_id, stars, comment, updated_at, ?, 'carte refaite 2026-12-08' FROM ratings WHERE item_id IN (${marks})`,
  ).run(Date.now(), ...ids);
  db.prepare(`DELETE FROM ratings WHERE item_id IN (${marks})`).run(...ids);
});

export interface UserRow {
  id: string;
  discord_id: string | null;
  display_name: string;
  password_hash: string | null;
  points: number;
  accrual_since: number;
  pity: number;
  packs_opened: number;
  cards_pulled: number;
  showcase: string;
  created_at: number;
  token_version: number;
  last_seen: number | null;
  free_packs: number;
}

export interface CardRow {
  uid: string;
  user_id: string;
  char_id: number;
  name: string;
  anime: string;
  image_url: string;
  kind: CardKind;
  rarity: Rarity | null;
  fav_rank: number | null;
  rank_source: "drop" | "migration";
  event_id: string | null;
  origin: string;
  obtained_at: number | null;
  favorite: number;
  legacy_rarity: string | null;
  ev_day?: number | null;
  skin?: string | null;
  framing?: string | null;
}

export function tx<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    db.exec("COMMIT");
    return out;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function getUser(id: string): UserRow | undefined {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
}

export function listUsers(): UserRow[] {
  return db.prepare("SELECT * FROM users ORDER BY created_at").all() as unknown as UserRow[];
}

export function getCards(userId: string): CardRow[] {
  return db.prepare("SELECT * FROM cards WHERE user_id = ?").all(userId) as unknown as CardRow[];
}

const insertCardStmt = db.prepare(`
  INSERT INTO cards (uid, user_id, char_id, name, anime, image_url, kind, rarity, fav_rank, rank_source,
                     event_id, origin, obtained_at, favorite, legacy_rarity, ev_day)
  VALUES (:uid, :user_id, :char_id, :name, :anime, :image_url, :kind, :rarity, :fav_rank, :rank_source,
          :event_id, :origin, :obtained_at, :favorite, :legacy_rarity, :ev_day)
`);

export function insertCard(c: CardRow) {
  insertCardStmt.run({ ev_day: null, ...c } as never);
}

export function deleteCards(uids: string[]) {
  const stmt = db.prepare("DELETE FROM cards WHERE uid = ?");
  for (const u of uids) stmt.run(u);
}

// ── Fil commun : on garde une copie de la carte, meme si elle est recyclee ou fusionnee ensuite
export const FEED_RARITIES = new Set(["SSR", "UR", "MYTH"]);
export const FEED_EVENT_MAX_RANK = 500;

export function logActivity(userId: string, type: "pull" | "fusion" | "event" | "bulk", card: CardRow, extra: Record<string, unknown> = {}) {
  db.prepare("INSERT INTO activity (user_id, type, data, at) VALUES (?, ?, ?, ?)").run(
    userId,
    type,
    JSON.stringify({ card, ...extra }),
    card.obtained_at ?? Date.now(),
  );
}

/** Une carte merite d'apparaitre dans le fil commun ? */
export function isFeedWorthy(c: CardRow): boolean {
  if (c.kind === "normal") return !!c.rarity && FEED_RARITIES.has(c.rarity);
  if (c.kind === "event") return (c.fav_rank ?? Infinity) <= FEED_EVENT_MAX_RANK;
  return false;
}

export function newUid(charId: number): string {
  return `${charId}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
