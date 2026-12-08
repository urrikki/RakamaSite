import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { compress } from "hono/compress";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { serve } from "@hono/node-server";
import { db, getCards, getUser, listUsers, type CardRow, type UserRow } from "./db.ts";
import { PASSWORD_MAX, PASSWORD_MIN, hashPassword, safeEqual, signToken, verifyPassword, verifyToken } from "./auth.ts";
import { pointsOf } from "./points.ts";
import { GameError, eventPacksAvailable, grindCards, openEventPacks, openPacks } from "./gacha.ts";
import { EVENTS, currentEvent, endOf, parisDay, unlockedDays } from "./events.ts";
import { animeOfDay, quizCoverSource, quizGuess, quizSkip, quizState, quizStreak, quizToday } from "./quiz.ts";
import {
  CARD_SKINS,
  FUSION_RULES,
  GRIND_EVENT_POINTS,
  MAX_PACKS_PER_OPEN,
  MS_PER_POINT,
  PACK_COST,
  PITY_THRESHOLD,
  POINTS_PER_DAY_PASSIVE,
  RECYCLE_THRESHOLDS,
  SKINNABLE,
  SLOT_RATES,
  type Rarity,
} from "./config.ts";
import { ensureUsers } from "./seed.ts";
import { claimGift, pendingGifts } from "./gifts.ts";
import { importDiscord, type DiscordData } from "./importer.ts";
import { getCharPage } from "./anilist.ts";

ensureUsers();

type Env = { Variables: { userId: string } };
const app = new Hono<Env>();

const origins = (process.env.WEB_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// ── Middlewares communs
// Le site (GitHub Pages) charge des images de l'API : ressources autorisees en cross-origin
app.use("*", secureHeaders({ crossOriginResourcePolicy: "cross-origin" }));
app.use("/api/*", cors({ origin: origins, allowHeaders: ["Content-Type", "Authorization"], maxAge: 86400 }));
app.use("/api/*", compress());
const smallBody = bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.json({ error: "Requête trop grosse." }, 413) });
const bigBody = bodyLimit({ maxSize: 30 * 1024 * 1024, onError: (c) => c.json({ error: "Fichier trop gros." }, 413) });
app.use("/api/*", (c, next) => (c.req.path.startsWith("/api/admin/") ? bigBody(c, next) : smallBody(c, next)));

app.onError((err, c) => {
  if (err instanceof GameError) return c.json({ error: err.message }, err.status as 400);
  // Le detail reste dans les logs du serveur, jamais dans la reponse
  console.error(err);
  return c.json({ error: "Erreur serveur. Réessaie dans un instant." }, 500);
});

// ── Lecture et validation des corps de requete
async function readJson(c: Context): Promise<Record<string, unknown>> {
  try {
    const b: unknown = await c.req.json();
    if (b && typeof b === "object" && !Array.isArray(b)) return b as Record<string, unknown>;
  } catch {
    /* JSON invalide : traite ci-dessous */
  }
  throw new GameError("Requête invalide.");
}

function str(v: unknown, max: number): string | null {
  return typeof v === "string" && v.length <= max ? v : null;
}

// ── Limitation des essais (connexion, code d'installation, admin)
// 5 echecs en 15 min sur une meme cle (IP, compte ou code) bloquent cette cle 15 min.
type Strike = { fails: number; first: number; lockedUntil: number };
const strikes = new Map<string, Strike>();
const MAX_FAILS = 5;
const STRIKE_WINDOW_MS = 15 * 60_000;
const LOCK_MS = 15 * 60_000;

function clientIp(c: Context): string {
  // Railway ajoute l'IP du client en dernier dans X-Forwarded-For
  const xff = c.req.header("x-forwarded-for");
  return xff?.split(",").pop()?.trim() || "direct";
}

function lockedFor(keys: string[]): number {
  const now = Date.now();
  return Math.max(0, ...keys.map((k) => (strikes.get(k)?.lockedUntil ?? 0) - now));
}

function strike(keys: string[]) {
  const now = Date.now();
  for (const k of keys) {
    let s = strikes.get(k);
    if (!s || now - s.first > STRIKE_WINDOW_MS) s = { fails: 0, first: now, lockedUntil: 0 };
    s.fails++;
    if (s.fails >= MAX_FAILS) s = { fails: 0, first: now, lockedUntil: now + LOCK_MS };
    strikes.set(k, s);
  }
}

function clearStrikes(keys: string[]) {
  for (const k of keys) strikes.delete(k);
}

setInterval(() => {
  const now = Date.now();
  for (const [k, s] of strikes) if (s.lockedUntil < now && now - s.first > STRIKE_WINDOW_MS) strikes.delete(k);
}, 3600_000).unref();

function tooManyTries(c: Context, waitMs: number) {
  return c.json({ error: `Trop d'essais. Réessaie dans ${Math.ceil(waitMs / 60_000)} min.` }, 429);
}

// ── Serialisation
/** "dx,dy,zoom" -> { x, y, z } (null si absent ou illisible) */
function framingOut(f: string | null | undefined) {
  if (!f) return null;
  const [x, y, z] = f.split(",").map(Number);
  return [x, y, z].every(Number.isFinite) ? { x, y, z } : null;
}

function cardOut(c: CardRow) {
  return {
    uid: c.uid,
    charId: c.char_id,
    name: c.name,
    anime: c.anime,
    image: c.image_url,
    kind: c.kind,
    rarity: c.rarity,
    rank: c.fav_rank,
    rankSource: c.rank_source,
    eventId: c.event_id,
    evDay: c.ev_day ?? null,
    origin: c.origin,
    obtainedAt: c.obtained_at,
    favorite: !!c.favorite,
    skin: c.skin ?? null,
    framing: framingOut(c.framing),
  };
}

function userOut(u: UserRow) {
  const p = pointsOf(u);
  return {
    id: u.id,
    name: u.display_name,
    points: p.points,
    nextPointInMs: p.nextPointInMs,
    pity: u.pity,
    packsOpened: u.packs_opened,
    cardsPulled: u.cards_pulled,
    showcase: JSON.parse(u.showcase) as string[],
    freePacks: u.free_packs ?? 0,
    gifts: pendingGifts(u.id),
  };
}

function publicUserOut(u: UserRow) {
  return { id: u.id, name: u.display_name, showcase: JSON.parse(u.showcase), packsOpened: u.packs_opened };
}

type ActivityRow = { id: number; user_id: string; type: string; data: string; at: number };

function feedOut(rows: ActivityRow[]) {
  const names = new Map(listUsers().map((u) => [u.id, u.display_name]));
  return rows.map((r) => {
    const d = JSON.parse(r.data) as { card: CardRow; from?: string; count?: number; tally?: Record<string, number> };
    return {
      id: r.id,
      userId: r.user_id,
      userName: names.get(r.user_id) ?? r.user_id,
      type: r.type,
      at: r.at,
      card: cardOut(d.card),
      from: d.from,
      count: d.count,
      tally: d.tally,
    };
  });
}

// ── Public
app.get("/api/health", (c) => c.json({ ok: true }));

app.get("/api/accounts", (c) => c.json(listUsers().map((u) => ({ id: u.id, name: u.display_name, hasPassword: !!u.password_hash }))));

app.post("/api/login", async (c) => {
  const body = await readJson(c);
  const user = str(body.user, 40);
  const password = str(body.password, PASSWORD_MAX);
  const setupCode = str(body.setupCode, 200);
  if (!user || !password) throw new GameError("Identifiants manquants.");

  const ip = clientIp(c);
  const keys = [`ip:${ip}`, `acct:${user}`];
  const wait = lockedFor(keys);
  if (wait) return tooManyTries(c, wait);

  const u = getUser(user);
  if (!u) {
    strike([`ip:${ip}`]);
    return c.json({ error: "Identifiants incorrects." }, 401);
  }
  if (!u.password_hash) {
    // Premiere connexion : on choisit son mot de passe, protege par le code d'installation
    const code = process.env.SETUP_CODE;
    if (!code) return c.json({ error: "Le code d'installation n'est pas configuré sur le serveur." }, 403);
    const setupWait = lockedFor(["setup"]);
    if (setupWait) return tooManyTries(c, setupWait);
    if (!setupCode || !safeEqual(setupCode, code)) {
      strike([...keys, "setup"]);
      return c.json({ error: "Code d'installation incorrect.", needSetup: true }, 403);
    }
    if (password.length < PASSWORD_MIN) throw new GameError(`Mot de passe trop court (${PASSWORD_MIN} caractères minimum).`);
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await hashPassword(password), u.id);
  } else if (!(await verifyPassword(password, u.password_hash))) {
    strike(keys);
    return c.json({ error: "Identifiants incorrects." }, 401);
  }
  clearStrikes(keys);
  return c.json({ token: signToken(u.id, u.token_version ?? 0) });
});

// Couverture floue du quiz (indice 3) : l'URL ne revele pas l'id AniList de l'anime
const coverCache = new Map<string, { type: string; buf: ArrayBuffer }>();
app.get("/api/quiz-cover/:day", async (c) => {
  const day = c.req.param("day");
  if (day !== parisDay()) return c.json({ error: "Introuvable." }, 404);
  let hit = coverCache.get(day);
  if (!hit) {
    const src = quizCoverSource(day);
    if (!src?.startsWith("https://")) return c.json({ error: "Introuvable." }, 404);
    const res = await fetch(src, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return c.json({ error: "Image indisponible." }, 502);
    hit = { type: res.headers.get("content-type") ?? "image/jpeg", buf: await res.arrayBuffer() };
    coverCache.clear();
    coverCache.set(day, hit);
  }
  return c.body(hit.buf, 200, { "Content-Type": hit.type, "Cache-Control": "private, max-age=600" });
});

// ── Authentifie
app.use("/api/me/*", authMw);
app.use("/api/me", authMw);
app.use("/api/game/*", authMw);

async function authMw(c: Context<Env>, next: () => Promise<void>) {
  const header = c.req.header("Authorization") ?? "";
  const tok = verifyToken(header.replace(/^Bearer\s+/i, ""));
  const u = tok ? getUser(tok.sub) : undefined;
  // Un changement de mot de passe incremente token_version : les anciens jetons ne passent plus
  if (!tok || !u || (u.token_version ?? 0) !== tok.v) return c.json({ error: "Non connecté." }, 401);
  c.set("userId", u.id);
  await next();
  // Donnees personnelles : jamais en cache (navigateur ou proxy)
  c.res.headers.set("Cache-Control", "no-store");
}

// Recapitulatif « depuis ta derniere visite » (seulement a l'ouverture du site, apres 30 min d'absence)
const RECAP_MIN_AWAY_MS = 30 * 60_000;
function recapFor(u: UserRow) {
  const since = u.last_seen;
  if (!since) return null;
  const awayMs = Date.now() - since;
  if (awayMs < RECAP_MIN_AWAY_MS) return null;
  const rows = db
    .prepare("SELECT * FROM activity WHERE at > ? AND user_id != ? ORDER BY at DESC LIMIT 40")
    .all(since, u.id) as unknown as ActivityRow[];
  return {
    since,
    awayMs,
    pointsEarned: Math.floor(awayMs / MS_PER_POINT),
    others: feedOut(rows.slice(0, 6)),
    othersCount: rows.length,
  };
}

app.get("/api/me", (c) => {
  const u = getUser(c.get("userId"))!;
  const visit = c.req.query("visit") === "1";
  const recap = visit ? recapFor(u) : null;
  if (visit) db.prepare("UPDATE users SET last_seen = ? WHERE id = ?").run(Date.now(), u.id);
  return c.json({
    user: userOut(u),
    cards: getCards(u.id).map(cardOut),
    rules: rules(),
    quizToday: { ...quizToday(u.id), streak: quizStreak(u.id) },
    recap,
  });
});

function rules() {
  return {
    packCost: PACK_COST,
    pointsPerDay: POINTS_PER_DAY_PASSIVE,
    msPerPoint: MS_PER_POINT,
    pityThreshold: PITY_THRESHOLD,
    recycle: RECYCLE_THRESHOLDS,
    fusion: FUSION_RULES,
    grindEventPoints: GRIND_EVENT_POINTS,
    maxPacksPerOpen: MAX_PACKS_PER_OPEN,
    slotRates: SLOT_RATES,
    passwordMin: PASSWORD_MIN,
  };
}

app.patch("/api/me", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  let token: string | undefined;
  if (body.name !== undefined) {
    const name = str(body.name, 200)?.trim().slice(0, 24);
    if (!name) throw new GameError("Pseudo vide.");
    db.prepare("UPDATE users SET display_name = ? WHERE id = ?").run(name, id);
  }
  if (body.showcase !== undefined) {
    if (!Array.isArray(body.showcase) || body.showcase.length > 4 || body.showcase.some((u) => typeof u !== "string")) {
      throw new GameError("Top 4 invalide.");
    }
    const owned = new Set(getCards(id).map((c) => c.uid));
    const sc = [...new Set(body.showcase as string[])].filter((u) => owned.has(u)).slice(0, 4);
    db.prepare("UPDATE users SET showcase = ? WHERE id = ?").run(JSON.stringify(sc), id);
  }
  if (body.password !== undefined) {
    const next = str(body.password, PASSWORD_MAX);
    const current = str(body.currentPassword, PASSWORD_MAX);
    if (!next || next.length < PASSWORD_MIN) throw new GameError(`Mot de passe trop court (${PASSWORD_MIN} caractères minimum).`);
    const u = getUser(id)!;
    const ipKey = `pw:${id}`;
    const wait = lockedFor([ipKey]);
    if (wait) return tooManyTries(c, wait);
    if (!u.password_hash || !current || !(await verifyPassword(current, u.password_hash))) {
      strike([ipKey]);
      throw new GameError("Mot de passe actuel incorrect.", 403);
    }
    clearStrikes([ipKey]);
    // Nouvelle version de jeton : toutes les autres sessions sont deconnectees
    db.prepare("UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?").run(await hashPassword(next), id);
    token = signToken(id, getUser(id)!.token_version);
  }
  return c.json({ user: userOut(getUser(id)!), token });
});

// Profils (les deux joueurs peuvent voir la collection de l'autre)
app.get("/api/game/players", (c) => c.json(listUsers().map(publicUserOut)));

app.get("/api/game/players/:id", (c) => {
  const u = getUser(c.req.param("id"));
  if (!u) throw new GameError("Joueur inconnu.", 404);
  return c.json({ user: publicUserOut(u), cards: getCards(u.id).map(cardOut) });
});

// Duel des deux freres : quelques chiffres legers pour la page d'accueil
app.get("/api/game/duel", (c) => {
  const today = parisDay();
  const cur = currentEvent(today);
  return c.json(
    listUsers().map((u) => {
      const s = db
        .prepare(
          `SELECT COUNT(*) AS n, COUNT(DISTINCT char_id) AS uniq, MIN(fav_rank) AS best,
                  SUM(CASE WHEN kind = 'normal' AND rarity IN ('UR', 'MYTH') THEN 1 ELSE 0 END) AS top
           FROM cards WHERE user_id = ?`,
        )
        .get(u.id) as { n: number; uniq: number; best: number | null; top: number | null };
      const best = s.best
        ? (db.prepare("SELECT name FROM cards WHERE user_id = ? AND fav_rank = ? LIMIT 1").get(u.id, s.best) as { name: string })
        : null;
      const week = cur
        ? (db.prepare("SELECT COUNT(DISTINCT ev_day) AS d FROM cards WHERE user_id = ? AND event_id = ?").get(u.id, cur.id) as {
            d: number;
          }).d
        : 0;
      return {
        id: u.id,
        name: u.display_name,
        cards: s.n,
        unique: s.uniq,
        best: best && s.best ? { rank: s.best, name: best.name } : null,
        top: s.top ?? 0,
        quizStreak: quizStreak(u.id, today),
        quiz: quizToday(u.id, today).status,
        week,
      };
    }),
  );
});

// ── Fil commun des cartes rares
app.get("/api/game/feed", (c) => {
  const raw = Number(c.req.query("limit") ?? 60);
  const limit = Number.isFinite(raw) ? Math.min(200, Math.max(1, Math.floor(raw))) : 60;
  const rows = db.prepare("SELECT * FROM activity ORDER BY at DESC, id DESC LIMIT ?").all(limit) as unknown as ActivityRow[];
  return c.json(feedOut(rows));
});

// ── Packs
app.post("/api/game/packs/open", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  const n = Math.floor(Number(body.count));
  if (!(n >= 1 && n <= MAX_PACKS_PER_OPEN)) throw new GameError(`Entre 1 et ${MAX_PACKS_PER_OPEN} packs.`);
  const res = await openPacks(id, n);
  return c.json({
    packs: res.packs.map((p) => ({ ...p, cards: p.cards.map(cardOut) })),
    fusions: res.fusions.map((f) => ({ ...f, card: cardOut(f.card) })),
    recycled: res.recycled,
    user: userOut(getUser(id)!),
  });
});

// ── Avis sur le design des cartes : chaque joueur note (1 a 5) et commente, les deux voient tout
const RATABLE = new Set([...EVENTS.map((e) => e.id), ...CARD_SKINS.map((s) => `skin-${s}`)]);

app.get("/api/game/ratings", (c) => {
  const names = new Map(listUsers().map((u) => [u.id, u.display_name]));
  const rows = db.prepare("SELECT user_id, item_id, stars, comment, updated_at FROM ratings ORDER BY updated_at DESC").all() as {
    user_id: string;
    item_id: string;
    stars: number;
    comment: string;
    updated_at: number;
  }[];
  return c.json(
    rows.map((r) => ({ userId: r.user_id, userName: names.get(r.user_id) ?? r.user_id, itemId: r.item_id, stars: r.stars, comment: r.comment, at: r.updated_at })),
  );
});

app.post("/api/game/ratings/:item", async (c) => {
  const id = c.get("userId");
  const item = c.req.param("item");
  if (!RATABLE.has(item)) throw new GameError("Carte inconnue.", 404);
  const body = await readJson(c);
  const stars = Number(body.stars);
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new GameError("Note entre 1 et 5.");
  if (comment.length > 600) throw new GameError("Commentaire trop long (600 caractères max).");
  db.prepare(
    `INSERT INTO ratings (user_id, item_id, stars, comment, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, item_id) DO UPDATE SET stars = excluded.stars, comment = excluded.comment, updated_at = excluded.updated_at`,
  ).run(id, item, stars, comment, Date.now());
  return c.json({ ok: true });
});

// ── Cadeaux (anniversaire, Noel)
app.post("/api/game/gifts/:key/claim", async (c) => {
  const id = c.get("userId");
  const key = c.req.param("key");
  if (key.length > 40) throw new GameError("Cadeau inconnu.", 404);
  const res = await claimGift(id, key);
  return c.json({ gift: res.gift, card: res.card ? cardOut(res.card) : null, user: userOut(getUser(id)!) });
});

// ── Cartes
app.post("/api/game/cards/:uid/favorite", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  if (typeof body.on !== "boolean") throw new GameError("Requête invalide.");
  const r = db.prepare("UPDATE cards SET favorite = ? WHERE uid = ? AND user_id = ?").run(body.on ? 1 : 0, c.req.param("uid"), id);
  if (!r.changes) throw new GameError("Carte introuvable.", 404);
  return c.json({ ok: true });
});

// Style de cadre d'une UR / MYTH : seulement ses propres cartes
app.post("/api/game/cards/:uid/skin", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  const skin = body.skin;
  if (typeof skin !== "string" || !(CARD_SKINS as readonly string[]).includes(skin)) throw new GameError("Style inconnu.");
  const card = db.prepare("SELECT kind, rarity FROM cards WHERE uid = ? AND user_id = ?").get(c.req.param("uid"), id) as
    | { kind: string; rarity: Rarity | null }
    | undefined;
  if (!card) throw new GameError("Carte introuvable.", 404);
  if (card.kind !== "normal" || !card.rarity || !SKINNABLE.has(card.rarity)) throw new GameError("Seules les UR et les Mythiques changent de style.");
  db.prepare("UPDATE cards SET skin = ? WHERE uid = ? AND user_id = ?").run(skin === "gothique" ? null : skin, c.req.param("uid"), id);
  return c.json({ ok: true });
});

// Recadrage de l'image d'une carte : seulement ses propres cartes. { reset: true } remet par defaut.
app.post("/api/game/cards/:uid/framing", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  let value: string | null = null;
  if (body.reset !== true) {
    const x = Number(body.x);
    const y = Number(body.y);
    const z = Number(body.z);
    if (![x, y, z].every(Number.isFinite) || Math.abs(x) > 150 || Math.abs(y) > 150 || z < 0.5 || z > 3) throw new GameError("Recadrage invalide.");
    const r = (n: number) => Math.round(n * 100) / 100;
    value = r(x) === 0 && r(y) === 0 && r(z) === 1 ? null : `${r(x)},${r(y)},${r(z)}`;
  }
  const res = db.prepare("UPDATE cards SET framing = ? WHERE uid = ? AND user_id = ?").run(value, c.req.param("uid"), id);
  if (!res.changes) throw new GameError("Carte introuvable.", 404);
  return c.json({ framing: framingOut(value) });
});

app.post("/api/game/cards/grind", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  const uids = body.uids;
  if (!Array.isArray(uids) || !uids.length) throw new GameError("Aucune carte.");
  if (uids.length > 500 || uids.some((u) => typeof u !== "string" || u.length > 80)) throw new GameError("Liste de cartes invalide.");
  const res = grindCards(id, [...new Set(uids as string[])]);
  return c.json({ ...res, user: userOut(getUser(id)!) });
});

// ── Evenements
app.get("/api/game/events", (c) => {
  const id = c.get("userId");
  const today = parisDay();
  const cur = currentEvent(today);
  return c.json({
    today,
    current: cur?.id ?? null,
    events: EVENTS.map((e) => ({
      ...e,
      end: endOf(e),
      unlocked: unlockedDays(e, today),
      available: eventPacksAvailable(id, e.id),
    })),
  });
});

app.post("/api/game/events/:id/open", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  const n = Math.min(7, Math.max(1, Math.floor(Number(body.count) || 1)));
  const cards = await openEventPacks(id, c.req.param("id"), n);
  return c.json({ cards: cards.map(cardOut), user: userOut(getUser(id)!) });
});

// ── Quiz
app.get("/api/game/quiz", async (c) => c.json(await quizState(c.get("userId"))));

app.post("/api/game/quiz/guess", async (c) => {
  const id = c.get("userId");
  const body = await readJson(c);
  const text = str(body.text, 200);
  if (!text) throw new GameError("Réponse vide.");
  const animeId = typeof body.id === "number" && Number.isInteger(body.id) && body.id > 0 ? body.id : undefined;
  const res = await quizGuess(id, { id: animeId, text });
  return c.json({ ...res, user: userOut(getUser(id)!) });
});

app.post("/api/game/quiz/skip", async (c) => c.json(await quizSkip(c.get("userId"))));

// ── Admin : import unique des donnees Discord (protege par SETUP_CODE)
let importLog: string[] = [];
let importRunning = false;
function adminCheck(c: Context<Env>): Response | null {
  const key = `admin:${clientIp(c)}`;
  const wait = lockedFor([key, "admin"]);
  if (wait) return tooManyTries(c, wait);
  const code = process.env.SETUP_CODE;
  const given = c.req.header("X-Setup-Code");
  if (!code || !given || !safeEqual(given, code)) {
    strike([key, "admin"]);
    return c.json({ error: "Interdit." }, 403);
  }
  return null;
}
app.post("/api/admin/import", async (c) => {
  const denied = adminCheck(c);
  if (denied) return denied;
  if (importRunning) return c.json({ error: "Import déjà en cours." }, 409);
  const data = (await readJson(c)) as unknown as DiscordData;
  const force = c.req.query("force") === "1";
  importLog = [];
  importRunning = true;
  importDiscord(data, force, (s) => importLog.push(s))
    .catch((e) => importLog.push("ERREUR : " + (e as Error).message))
    .finally(() => (importRunning = false));
  return c.json({ started: true });
});
app.get("/api/admin/import", (c) => {
  const denied = adminCheck(c);
  if (denied) return denied;
  return c.json({ running: importRunning, log: importLog });
});

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, () => {
  console.log(`Rakama API sur http://localhost:${port}`);
  warmCharPages();
  // Toutes les 6 h : les pages de plus de 24 h se rafraichissent en fond (rangs a jour)
  setInterval(warmCharPages, 6 * 3600 * 1000);
});

// Prechauffe le cache des persos (pages 1-80) pour que les ouvertures soient instantanees
async function warmCharPages() {
  // Le quiz du jour d'abord (synopsis long + noms des persos), avant la file AniList du cache
  await animeOfDay().catch((e) => console.warn(`[warm] quiz : ${(e as Error).message}`));
  for (let page = 1; page <= 80; page++) {
    try {
      await getCharPage(page);
    } catch (e) {
      console.warn(`[warm] page ${page} : ${(e as Error).message}`);
    }
  }
  console.log("[warm] cache des personnages prêt");
}
