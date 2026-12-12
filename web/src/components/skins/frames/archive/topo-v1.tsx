import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./topo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Releve topographique » (id timbre), version du 2026-12-11.
// Remplace la Carte au tresor (archivee dans frames/archive/).
// Le perso devient une feuille de carte topographique : l'image, ternie
// en couleurs de papier imprime, est parcourue de courbes de niveau
// calculees par un filtre (luminance lissee, decoupee en paliers, bords
// des paliers), avec une teinte d'altitude douce. Sur les marges, les
// graduations et les coordonnees ; en haut a droite, le nord ; en bas, le
// cartouche de la feuille : le nom en titre, l'anime en region, le rang en
// numero de feuille, et l'echelle. Un sentier balise rouge et blanc monte
// le long du bord gauche jusqu'a un fanion.
// Animation : a l'apparition, le sentier se trace et le fanion se plante ;
// le reticule du cartographe suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Sentier balise : du bas de la carte au fanion, le long du bord gauche */
const TRAIL = "M30 307 C26 292 40 284 34 270 C28 256 14 252 18 236 C22 220 36 214 30 198 C25 184 14 176 20 160 C24 150 32 146 30 134";
const FLAG = { x: 30, y: 134 };
/** Graduations des marges, tous les 22 u */
const TICKS = (() => {
  let d = "";
  for (let x = 22; x < 220; x += 22) d += `M${x} 0 V4 M${x} 303 V307 `;
  for (let y = 22; y < 307; y += 22) d += `M0 ${y} H4 M216 ${y} H220 `;
  return d;
})();

export function TopoDefs(): ReactElement {
  return (
    <>
      {/* Courbes de niveau : luminance lissee, paliers, bords des paliers */}
      <filter id="tp-topo" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="2.6" result="soft" />
        <feComponentTransfer in="soft" result="steps">
          <feFuncR type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
          <feFuncG type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
          <feFuncB type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
        </feComponentTransfer>
        <feConvolveMatrix in="steps" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
        <feConvolveMatrix in="steps" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e2" />
        <feComposite in="e1" in2="e2" operator="arithmetic" k2="1" k3="1" result="edges" />
        <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.52  0 0 0 0 0.32  0 0 0 0 0.17  1.5 0 0 0 0" result="lines" />
        {/* Teinte d'altitude : vert dans les creux, ocre sur les hauteurs */}
        <feComponentTransfer in="steps" result="hyps">
          <feFuncR type="table" tableValues="0.55 0.66 0.8 0.88 0.92 0.95" />
          <feFuncG type="table" tableValues="0.62 0.74 0.82 0.82 0.85 0.93" />
          <feFuncB type="table" tableValues="0.5 0.56 0.6 0.58 0.66 0.86" />
        </feComponentTransfer>
        {/* L'image, ternie en encres de carte */}
        <feColorMatrix in="SourceGraphic" type="saturate" values="0.62" result="desat" />
        <feComponentTransfer in="desat" result="ink">
          <feFuncR type="linear" slope="0.66" intercept="0.31" />
          <feFuncG type="linear" slope="0.64" intercept="0.29" />
          <feFuncB type="linear" slope="0.56" intercept="0.24" />
        </feComponentTransfer>
        <feBlend in="ink" in2="hyps" mode="multiply" result="map0" />
        <feComposite in="map0" in2="ink" operator="arithmetic" k2="0.45" k3="0.55" result="map" />
        <feMerge>
          <feMergeNode in="map" />
          <feMergeNode in="lines" />
        </feMerge>
      </filter>
      <linearGradient id="tp-paper" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f7f1de"], [1, "#ece2c6"]]} />
      </linearGradient>
      <symbol id="tp-sheet" viewBox="0 0 220 307">
        {/* Cadre de la feuille : filet noir, graduations */}
        <rect x="1.2" y="1.2" width="217.6" height="304.6" fill="none" stroke="#2a2420" strokeWidth="0.9" />
        <path d={TICKS} stroke="#2a2420" strokeWidth="0.7" />
        {/* Nord */}
        <g transform="translate(200 30)">
          <circle r="9" fill="#f7f1de" fillOpacity="0.85" stroke="#2a2420" strokeWidth="0.6" />
          <path d="M0 -7.4 L3 2.6 L0 0.8 Z" fill="#2a2420" />
          <path d="M0 -7.4 L-3 2.6 L0 0.8 Z" fill="#f7f1de" stroke="#2a2420" strokeWidth="0.4" />
          <path d="M0 0.8 L3 2.6 L0 7 L-3 2.6 Z" fill="#b8b0a0" stroke="#2a2420" strokeWidth="0.3" />
        </g>
        {/* Cartouche de la feuille */}
        <rect x="104.6" y="262.4" width="108" height="38" fill="#000" opacity="0.18" />
        <rect x="103" y="260.6" width="108" height="38" fill="url(#tp-paper)" stroke="#2a2420" strokeWidth="0.9" />
        <rect x="104.8" y="262.4" width="104.4" height="34.4" fill="none" stroke="#2a2420" strokeWidth="0.35" />
        {/* Echelle : bandes noires et blanches */}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={108 + i * 8} y="293.4" width="8" height="2.2" fill={i % 2 ? "#f7f1de" : "#2a2420"} stroke="#2a2420" strokeWidth="0.3" />
        ))}
      </symbol>
    </>
  );
}

export function Topo({ card, seed }: P) {
  const s = Math.abs(seed || 7);
  const lat = `${38 + (s % 17)}°${String((s >> 3) % 60).padStart(2, "0")}′ N`;
  const lon = `${(s >> 5) % 12}°${String((s >> 7) % 60).padStart(2, "0")}′ E`;
  return (
    <div className="sk sk-tp">
      <Win x={0} y={0} w={220} h={307} className="tp-map">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tp-grain" />
      <Layer className="tp-over">
        <use href="#tp-sheet" />
        {/* Sentier balise rouge et blanc, et son fanion */}
        <path className="tp-trail tp-trail-w" d={TRAIL} pathLength={1} />
        <path className="tp-trail tp-trail-r" d={TRAIL} pathLength={1} />
        <g className="tp-flag" transform={`translate(${FLAG.x} ${FLAG.y})`}>
          <path d="M0 0 V-13" stroke="#2a2420" strokeWidth="0.9" />
          <path d="M0 -13 L9 -10 L0 -7 Z" fill="#c8202a" stroke="#6a0e12" strokeWidth="0.4" />
          <circle r="1.5" fill="#c8202a" stroke="#f7f1de" strokeWidth="0.5" />
        </g>
      </Layer>
      <div className="tp-coord tp-c1">{lat}</div>
      <div className="tp-coord tp-c2">{lon}</div>
      <div className="tp-title">
        <div className="tp-name fr-line" style={{ fontSize: fit(card.name, 1.05, 14, 0.82) }}>
          {card.name}
        </div>
        <div className="tp-anime fr-line">{card.anime || "—"}</div>
        <div className="tp-sheet-no">
          Feuille {rankTxt(card.rank).replace("#", "n° ")}
        </div>
      </div>
      <div className="tp-scale">1 : 25 000</div>
      <i className="tp-reticle" />
    </div>
  );
}
