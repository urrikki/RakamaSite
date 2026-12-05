// ─────────────────────────────────────────────────────────────
// Geometrie de la niche gothique des cartes normales, dans le repere
// d'une carte : viewBox 0 0 220 307 (22em x 30.7em, 10 unites = 1em).
// Fenetre = arc brise : deux arcs de rayon R dont les centres sont
// decales de DX vers l'interieur (pointe a y 16, naissance a y 128).
// ─────────────────────────────────────────────────────────────

export type Pt = { x: number; y: number };
/** Point de l'arc, normale exterieure (nx, ny) et tangente vers la pointe (tx, ty) */
export type Sample = Pt & { nx: number; ny: number; tx: number; ty: number };

export const CX = 110;
export const XL = 16;
export const XR = 204;
export const SPRING = 128;
export const BOTTOM = 240;
export const R = 113.7;
export const DX = 19.7;

const f = (n: number) => +n.toFixed(2);

/** Angle (repere SVG) du sommet pour un arc de rayon r ; l'arc gauche part de l'angle PI. */
const apexAngle = (r: number) => Math.atan2(-Math.sqrt(r * r - DX * DX), -DX) + 2 * Math.PI;

/** Hauteur de la pointe de l'arc decale de d (d > 0 vers l'exterieur). */
export const apexY = (d = 0) => SPRING - Math.sqrt((R + d) ** 2 - DX * DX);

/** Contour de la fenetre decale de d : ouvert (moulures) ou ferme (decoupe). */
export function archPath(d = 0, closed = false, bottom = BOTTOM): string {
  const r = f(R + d);
  const p = `M${f(XL - d)} ${bottom} V${SPRING} A${r} ${r} 0 0 1 ${CX} ${f(apexY(d))} A${r} ${r} 0 0 1 ${f(XR + d)} ${SPRING} V${bottom}`;
  return closed ? p + " Z" : p;
}

/** Point de l'arc gauche au parametre t (0 = naissance, 1 = pointe), decale de d. */
function leftAt(t: number, d: number): Sample {
  const r = R + d;
  const a = Math.PI + (apexAngle(r) - Math.PI) * t;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: CX + DX + r * c, y: SPRING + r * s, nx: c, ny: s, tx: -s, ty: c };
}

const mirror = (p: Sample): Sample => ({ x: 2 * CX - p.x, y: p.y, nx: -p.nx, ny: p.ny, tx: -p.tx, ty: p.ty });

/** n points par cote, regulierement espaces entre les parametres from et to, decales de d. */
export function archPoints(n: number, d = 0, from = 0, to = 1): Sample[] {
  const left: Sample[] = [];
  for (let k = 1; k <= n; k++) left.push(leftAt(from + ((to - from) * k) / (n + 1), d));
  return [...left, ...left.map(mirror).reverse()];
}

/** Points tous les `step` unites sur tout le contour (piedroits jusqu'a `bottom`, puis arc), decales de d. */
export function outlinePoints(step: number, d: number, bottom: number): Pt[] {
  const r = R + d;
  const arcLen = r * (apexAngle(r) - Math.PI);
  const pts: Pt[] = [];
  const nArc = Math.max(1, Math.round(arcLen / step));
  for (let k = 0; k <= nArc; k++) pts.push(leftAt(k / nArc, d));
  const nJamb = Math.floor((bottom - SPRING) / step);
  for (let k = 1; k <= nJamb; k++) pts.push({ x: XL - d, y: SPRING + k * step });
  return [...pts, ...pts.map((p) => ({ x: 2 * CX - p.x, y: p.y }))];
}

/**
 * Fenetre a redents (SR et plus) : n lobes par cote. Les pointes sont posees sur
 * l'arc decale de `depth` vers l'interieur ; chaque lobe est un arc de cercle de
 * fleche `depth`, bombe vers la pierre : rayon = (c^2/4 + d^2) / (2d).
 */
export function cuspedPath(n = 6, depth = 4.5, closed = true): string {
  const pts: Pt[] = [{ x: XL, y: SPRING }];
  for (let k = 1; k <= n; k++) pts.push(leftAt(k / n, -depth));
  const lobe = (a: Pt, b: Pt, i: number) => {
    const c = Math.hypot(b.x - a.x, b.y - a.y);
    const d = i === 0 ? depth * 0.6 : depth;
    const rho = f((c * c) / 4 / (2 * d) + d / 2);
    return ` A${rho} ${rho} 0 0 1 ${f(b.x)} ${f(b.y)}`;
  };
  let p = `M${XL} ${BOTTOM} V${SPRING}`;
  for (let i = 0; i < n; i++) p += lobe(pts[i], pts[i + 1], i);
  for (let i = n - 1; i >= 0; i--) {
    const a = { x: 2 * CX - pts[i + 1].x, y: pts[i + 1].y };
    const b = { x: 2 * CX - pts[i].x, y: pts[i].y };
    p += lobe(a, b, i);
  }
  p += ` V${BOTTOM}`;
  return closed ? p + " Z" : p;
}

/** Ligne ondulee le long d'un segment (rinceaux de la bordure) */
export function wave(x0: number, y0: number, x1: number, y1: number, amp: number, period: number): string {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const n = Math.max(2, Math.round(len / 2));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const s = (len * i) / n;
    const o = amp * Math.sin((2 * Math.PI * s) / period);
    d += `${i ? " L" : "M"}${f(x0 + ux * s - uy * o)} ${f(y0 + uy * s + ux * o)}`;
  }
  return d;
}
