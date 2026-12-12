// ─────────────────────────────────────────────────────────────
// Tuile de coups de brosse a l'huile, pour un feDisplacementMap : chaque pixel
// porte le chemin jusqu'au centre de sa touche. Dessinee une seule fois, en
// canvas. Sert a la semaine « Impressionnisme ».
// ─────────────────────────────────────────────────────────────
import { rng } from "./kit";

/** Cote de la tuile en px, et portee du deplacement */
export const T = 160;
export const REACH = 24;

type Tiles = { map: string; relief: string };
let tiles: Tiles | null = null;

/** Tuile de touches : carte de deplacement et relief, dessinees une seule fois (x2 pour la nettete) */
export function brushTiles(): Tiles {
  if (tiles) return tiles;
  const N = T * 2;
  const r = rng(77);
  const map = new ImageData(N, N);
  const rel = new ImageData(N, N);
  const TAU = Math.PI * 2;
  for (let s = 0; s < 2600; s++) {
    const cx = r() * N;
    const cy = r() * N;
    // Courant de la brosse : periodique pour que la tuile se raccorde
    const a = -0.5 + 0.75 * Math.sin((cy / N) * TAU) + 0.6 * Math.sin((cx / N) * TAU + 1.3) + (r() - 0.5) * 0.5;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const L = 11 + r() * 8;
    const W = 3.4 + r() * 2.2;
    const tone = (r() - 0.5) * 34;
    const warm = (r() - 0.5) * 30;
    const hairs = Array.from({ length: 9 }, () => r());
    const R = Math.ceil(L * 1.2);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = dx * ca + dy * sa;
        const v = (-dx * sa + dy * ca) / W;
        if (v < -1 || v > 1) continue;
        const hair = hairs[Math.floor((v + 1) * 4.49)];
        if (Math.abs(u) > L * (0.75 + 0.35 * hair) * Math.sqrt(1 - v * v * 0.7)) continue;
        const x = (((Math.round(cx) + dx) % N) + N) % N;
        const y = (((Math.round(cy) + dy) % N) + N) % N;
        const i = (y * N + x) * 4;
        map.data[i] = 128 - ((dx / 2) * 255) / REACH;
        map.data[i + 1] = 128 - ((dy / 2) * 255) / REACH;
        map.data[i + 2] = 128;
        map.data[i + 3] = 255;
        // Arete eclairee d'en haut a gauche, sillons des poils, bout charge de pate
        const lit = v * (sa * 0.7 - ca * 0.7) * 46 + (hair - 0.5) * 30 + (u / L) * 10;
        rel.data[i] = 128 + lit + tone + warm;
        rel.data[i + 1] = 128 + lit + tone;
        rel.data[i + 2] = 128 + lit + tone - warm;
        rel.data[i + 3] = 255;
      }
    }
  }
  const url = (d: ImageData) => {
    const c = document.createElement("canvas");
    c.width = c.height = N;
    c.getContext("2d")?.putImageData(d, 0, 0);
    return c.toDataURL();
  };
  tiles = { map: url(map), relief: url(rel) };
  return tiles;
}
