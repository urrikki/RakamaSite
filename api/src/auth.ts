import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { promisify } from "node:util";
import { DB_PATH } from "./db.ts";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

// Secret de signature des jetons : variable d'env, sinon genere une fois et garde sur le volume
function loadSecret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const file = dirname(DB_PATH) + "/auth_secret";
  if (!existsSync(file)) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  return readFileSync(file, "utf8").trim();
}
const SECRET = loadSecret();
const TOKEN_TTL_MS = 120 * 24 * 3600 * 1000;

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

// scrypt asynchrone : un calcul de hash ne bloque plus le serveur pendant ~80 ms
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [, saltHex, hashHex] = stored.split("$");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const got = await scryptAsync(pw, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(expected, got);
}

/** Comparaison a temps constant de deux chaines de longueurs quelconques. */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function b64url(s: string) {
  return Buffer.from(s).toString("base64url");
}

/** `version` = users.token_version : changer de mot de passe invalide les anciens jetons. */
export function signToken(userId: string, version: number): string {
  const payload = b64url(JSON.stringify({ sub: userId, v: version, exp: Date.now() + TOKEN_TTL_MS }));
  const sig = createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string | undefined): { sub: string; v: number } | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub?: unknown; v?: unknown; exp?: unknown };
    if (typeof data.sub !== "string" || typeof data.exp !== "number" || data.exp <= Date.now()) return null;
    // Les jetons emis avant l'ajout des versions n'ont pas de « v » : version 0
    return { sub: data.sub, v: typeof data.v === "number" ? data.v : 0 };
  } catch {
    return null;
  }
}
