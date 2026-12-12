// ─────────────────────────────────────────────────────────────
// Trace calcule des decors d'evenement (repere 220 x 307) : courbes lisses,
// formes effilees, points le long d'une courbe. Partage par les cartes.
// ─────────────────────────────────────────────────────────────

/** Point ; un troisieme terme vrai en fait un angle vif */
export type Pt = [number, number, 1?];

export const f2 = (v: number) => v.toFixed(2);
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const MIRROR = "translate(220 0) scale(-1 1)";

/** Courbe lisse qui passe par des points */
export function trace(pts: Pt[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = b[2] ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = c[2] ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${f2(c1[0])} ${f2(c1[1])} ${f2(c2[0])} ${f2(c2[1])} ${f2(c[0])} ${f2(c[1])}`;
  }
  return closed ? `${d} Z` : d;
}

/** Ligne brisee */
export const poly = (pts: Pt[], closed = true) => `M${pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")}${closed ? " Z" : ""}`;

/** n + 1 points le long d'une courbe de Bezier quadratique (3 points) ou cubique (4 points) */
export function bez(p: Pt[], n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const m = 1 - t;
    const k = p.length === 3 ? [m * m, 2 * m * t, t * t] : [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
    return [k.reduce((s, v, j) => s + v * p[j][0], 0), k.reduce((s, v, j) => s + v * p[j][1], 0)] as Pt;
  });
}

/** Point i d'une suite : tangente unitaire t et normale n */
export function dir(pts: Pt[], i: number) {
  const a = pts[Math.max(0, i - 1)];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [-t[1], t[0]] as Pt };
}

/** Contour d'une ligne epaisse ; w(u) donne la largeur de u = 0 (debut) a 1 (fin) */
export function taper(pts: Pt[], w: (u: number) => number): string {
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((p, i) => {
    const { n } = dir(pts, i);
    const h = w(i / (pts.length - 1)) / 2;
    L.push([p[0] + n[0] * h, p[1] + n[1] * h]);
    R.push([p[0] - n[0] * h, p[1] - n[1] * h]);
  });
  return poly([...L, ...R.reverse()]);
}

/** Grain en image data:, calcule une seule fois ; matrice = ligne alpha et couleur */
export const grain = (freq: string, matrix: string, size = 96, octaves = 3) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'/><feColorMatrix values='${matrix}'/></filter><rect width='${size}' height='${size}' filter='url(#n)'/></svg>`,
  )}`;

/** Disque, en chemin (pour unir beaucoup de ronds en une seule forme) */
export const disc = (x: number, y: number, r: number) => `M${f2(x - r)} ${f2(y)} a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0 a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0 Z`;

/** Cumulus dessine : plein, ombres du bas et volutes de lumiere ; (x, y) = milieu de la base */
export function cumulus(x: number, y: number, w: number, h: number, r: () => number, n = 18) {
  let body = "";
  let shade = "";
  let light = "";
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5;
    const top = h * (1 - (Math.abs(u) * 2) ** 2.1) * (0.6 + r() * 0.45);
    for (const k of [0.15, 0.6, 1]) {
      const s = Math.max(h * 0.1, h * (0.34 - 0.13 * k) * (0.8 + r() * 0.5) * (1 - Math.abs(u) * 0.8));
      const [cx, cy] = [x + u * w + (r() - 0.5) * 4, y - top * k];
      body += disc(cx, cy, s);
      if (k < 1) shade += disc(cx + s * 0.1, cy + s * 0.34, s * 0.8);
      if (k > 0.5) light += disc(cx - s * 0.16, cy - s * 0.22, s * 0.68);
    }
  }
  return { body, shade, light };
}

/** Ligne qui s'enroule : depart, cap en degres, longueur, courbure(u) en degres par pas */
export function curl(x: number, y: number, a: number, len: number, k: (u: number) => number, n = 60): Pt[] {
  const pts: Pt[] = [[x, y]];
  let t = a;
  for (let i = 1; i <= n; i++) {
    t += k(i / n);
    const s = len / n;
    const p = pts[i - 1];
    pts.push([p[0] + Math.cos(rad(t)) * s, p[1] + Math.sin(rad(t)) * s]);
  }
  return pts;
}

/** Liste de points en texte (starPts de kit.tsx) changee en chemin */
export const star = (pts: string) => `M${pts.split(" ").join(" L")} Z`;
