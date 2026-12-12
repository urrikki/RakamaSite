import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./impression-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Impressionnisme » (id fiche), version du 2026-12-12.
// Remplace l'Alchimie (archivee dans frames/archive/).
// Le perso peint a l'huile, par touches. Les touches sont de vraies
// touches : un canvas dessine une fois une tuile de coups de brosse qui
// suivent un courant, et y code pour chaque pixel le chemin jusqu'au
// centre de sa touche. Un feDisplacementMap s'en sert : toute la touche
// prend une seule couleur, celle de l'image en son centre. Une deuxieme
// tuile, alignee, porte le relief de la pate (poils, aretes eclairees d'en
// haut a gauche, couleurs rompues). Le bas glisse vers l'outremer, et le
// nom y est signe au pinceau comme par le peintre, avec le rang a la place
// de l'annee.
// Animation : a l'apparition un large coup de brosse pose la peinture sur
// la toile ; ensuite des taches de soleil passent a travers un feuillage
// (lumiere de Renoir). La lumiere sur la pate suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Cote de la tuile en px, et portee du deplacement */
const T = 160;
const REACH = 24;

type Tiles = { map: string; relief: string };
let tiles: Tiles | null = null;

/** Tuile de touches : carte de deplacement et relief, dessinees une seule fois (x2 pour la nettete) */
function brushTiles(): Tiles {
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

/** Large coup de brosse qui pose la peinture : bord effiloche par les poils */
const SWATH = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 100' preserveAspectRatio='none' width='900' height='300'><filter id='f' x='-5%' width='110%'><feTurbulence type='fractalNoise' baseFrequency='0.004 0.35' numOctaves='3' seed='6'/><feDisplacementMap in='SourceGraphic' scale='70' xChannelSelector='R' yChannelSelector='A'/></filter><path d='M-40 -40 H160 V140 H-40 Z' filter='url(#f)'/></svg>`,
);
/** Taches de soleil sous un feuillage */
const DAPPLE = (() => {
  const r = rng(31);
  const spots = Array.from({ length: 26 }, () => {
    const x = r() * 200;
    const y = r() * 200;
    const s = 6 + r() * 15;
    const e = `rx='${s.toFixed(1)}' ry='${(s * (0.6 + r() * 0.3)).toFixed(1)}' opacity='${(0.5 + r() * 0.5).toFixed(2)}'`;
    return [-200, 0].flatMap((ox) => [-200, 0].map((oy) => `<ellipse cx='${(x + ox + 200 * Number(x < 30)).toFixed(1)}' cy='${(y + oy + 200 * Number(y < 30)).toFixed(1)}' ${e}/>`)).join("");
  }).join("");
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' width='200' height='200'><filter id='b'><feGaussianBlur stdDeviation='6'/></filter><g fill='#fff0b8' filter='url(#b)'>${spots}</g></svg>`);
})();

/** Peinture a l'huile ; k : taille des touches (plus fines sur les petites cartes) */
function Oil({ id, k, map }: { id: string; k: number; map: string }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feImage href={map} x="0" y="0" width={T * k} height={T * k} preserveAspectRatio="none" result="t" />
      <feTile in="t" result="m" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={0.8 * k} result="b" />
      <feDisplacementMap in="b" in2="m" scale={REACH * k} xChannelSelector="R" yChannelSelector="G" result="o" />
      <feColorMatrix in="o" type="saturate" values="1.45" />
    </filter>
  );
}

export function ImpressionDefs(): ReactElement {
  const t = brushTiles();
  return (
    <>
      <style>{`.sk-im{--im-relief:url(${t.relief});--im-swath:${SWATH};--im-dapple:${DAPPLE}}`}</style>
      <Oil id="im-oil" k={0.65} map={t.map} />
      <Oil id="im-oil-s" k={0.45} map={t.map} />
    </>
  );
}

export function Impression({ card }: P) {
  return (
    <div className="sk sk-im">
      <div className="im-paint">
        {/* Agrandi de 5 % : les touches du bord ne vont pas chercher hors de l'image */}
        <div className="im-canvas">
          <Win x={0} y={0} w={220} h={307} className="im-photo">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            <i className="im-deep" />
          </Win>
          <i className="im-relief" />
        </div>
        <i className="im-sun" />
        <i className="im-rake" />
      </div>
      <div className="im-sign">
        <div className="im-name fr-line" style={{ fontSize: fit(card.name, 2.2, 13, 1.2) }}>
          {card.name}
        </div>
        <div className="im-line">
          <span className="im-anime fr-line">{card.anime || "—"}</span>
          <span className="im-rank">{rankTxt(card.rank)}</span>
        </div>
      </div>
    </div>
  );
}
