import { db, insertCard, logActivity, tx, type CardRow } from "./db.ts";
import { parisDay } from "./events.ts";
import { GameError, makeCard, openingLocks, pickCharacter } from "./gacha.ts";

// ─────────────────────────────────────────────
// Cadeaux : a son anniversaire, chaque joueur recoit 10 packs et un pack
// anniversaire (1 carte Mythique marquee « offerte »). A Noel, les deux
// joueurs recoivent 10 packs. Chaque cadeau se recupere une fois, pendant
// les 7 jours qui suivent la date (heure de Paris).
// ─────────────────────────────────────────────

/** Anniversaires (MM-JJ) par id de joueur */
export const BIRTHDAYS: Record<string, string> = { urrikki: "02-05", frere: "09-10" };
const CHRISTMAS = "12-25";
export const GIFT_PACKS = 10;
const WINDOW_DAYS = 7;

/** Carte d'anniversaire : un perso connu (pages 1 a 10 d'AniList, top 500) */
const BIRTHDAY_BANDS = [{ upTo: 1, from: 1, to: 10 }];

export interface Gift {
  key: string;
  kind: "birthday" | "noel";
  title: string;
  packs: number;
  myth: boolean;
  start: string;
}

const DAY_MS = 24 * 3600 * 1000;
const dayNum = (iso: string) => Math.round(Date.parse(iso + "T00:00:00Z") / DAY_MS);

/** Cadeaux ouverts aujourd'hui pour ce joueur (recuperes ou non) */
function giftsOpenFor(userId: string, today = parisDay()): Gift[] {
  const year = Number(today.slice(0, 4));
  const out: Gift[] = [];
  for (const y of [year - 1, year]) {
    const md = BIRTHDAYS[userId];
    if (md) out.push({ key: `birthday-${y}`, kind: "birthday", title: "Joyeux anniversaire !", packs: GIFT_PACKS, myth: true, start: `${y}-${md}` });
    out.push({ key: `noel-${y}`, kind: "noel", title: "Joyeux Noël !", packs: GIFT_PACKS, myth: false, start: `${y}-${CHRISTMAS}` });
  }
  return out.filter((g) => {
    const d = dayNum(today) - dayNum(g.start);
    return d >= 0 && d < WINDOW_DAYS;
  });
}

function claimedKeys(userId: string): Set<string> {
  const rows = db.prepare("SELECT gift_key FROM gifts WHERE user_id = ?").all(userId) as { gift_key: string }[];
  return new Set(rows.map((r) => r.gift_key));
}

/** Cadeaux a recuperer maintenant */
export function pendingGifts(userId: string, today = parisDay()): Gift[] {
  const done = claimedKeys(userId);
  return giftsOpenFor(userId, today).filter((g) => !done.has(g.key));
}

export async function claimGift(userId: string, key: string, today = parisDay()): Promise<{ gift: Gift; card: CardRow | null }> {
  const gift = pendingGifts(userId, today).find((g) => g.key === key);
  if (!gift) throw new GameError("Ce cadeau n'est pas disponible.", 404);
  if (openingLocks.has(userId)) throw new GameError("Une ouverture est déjà en cours.", 409);
  openingLocks.add(userId);
  try {
    // Le perso est tire avant la transaction (appel AniList), puis tout est ecrit d'un coup
    const card = gift.myth
      ? makeCard(userId, await pickCharacter(BIRTHDAY_BANDS), { rarity: "MYTH", origin: "birthday" })
      : null;
    tx(() => {
      const r = db.prepare("INSERT OR IGNORE INTO gifts (user_id, gift_key, claimed_at) VALUES (?, ?, ?)").run(userId, key, Date.now());
      if (!r.changes) throw new GameError("Cadeau déjà récupéré.", 409);
      db.prepare("UPDATE users SET free_packs = free_packs + ? WHERE id = ?").run(gift.packs, userId);
      if (card) {
        insertCard(card);
        db.prepare("UPDATE users SET cards_pulled = cards_pulled + 1 WHERE id = ?").run(userId);
        logActivity(userId, "pull", card, { from: "birthday" });
      }
    });
    return { gift, card };
  } finally {
    openingLocks.delete(userId);
  }
}
