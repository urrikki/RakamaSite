import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./genga-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Genga » (id comics), version du 2026-12-11.
// Remplace le Jukebox (archive dans frames/archive/).
// Le perso sur une feuille de production d'animation : a gauche le dessin
// cle au crayon (contours calcules par un filtre, ombres au crayon bleu,
// sur papier d'animation avec le cadre de champ imprime en bleu), a droite
// la meme image en couleurs finales. La frontiere entre les deux glisse
// lentement, comme si on peignait la feuille. En haut, les trous de la
// barre de registre et le numero du dessin cle entoure au crayon rouge ;
// en bas, le cartouche de la feuille : titre (l'anime), personnage (le
// nom, ecrit au crayon) et numero de plan (le rang).
// Animation : a l'apparition, la couleur entre depuis la droite ; ensuite
// la frontiere va et vient. Le papier capte la lumiere de la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Cadre de champ imprime sur le papier : rectangle, croix du centre, graduations */
const FIELD = (() => {
  let d = "M16 28 H204 V252 H16 Z M110 132 V148 M102 140 H118 ";
  for (let i = 1; i < 12; i++) {
    const x = 16 + (188 / 12) * i;
    const y = 28 + (224 / 12) * i;
    d += `M${x.toFixed(1)} 28 v3 M${x.toFixed(1)} 252 v-3 M16 ${y.toFixed(1)} h3 M204 ${y.toFixed(1)} h-3 `;
  }
  return d;
})();

export function GengaDefs(): ReactElement {
  return (
    <>
      {/* Dessin au crayon : contours de l'image, ombres au crayon bleu, papier */}
      <filter id="gn-pencil" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="0.5" result="soft" />
        <feConvolveMatrix in="soft" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
        <feConvolveMatrix in="soft" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e2" />
        <feComposite in="e1" in2="e2" operator="arithmetic" k2="1" k3="1" result="edges" />
        <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.18  0 0 0 0 0.22  6.5 0 0 0 -0.1" result="lines" />
        <feGaussianBlur in="lum" stdDeviation="1.4" result="blur" />
        <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.56  0 0 0 0 0.92  -4 0 0 0 1.3" result="shade0" />
        <feComponentTransfer in="shade0" result="shade">
          <feFuncA type="discrete" tableValues="0 0.24 0.24" />
        </feComponentTransfer>
        <feFlood floodColor="#f5f2e9" result="paper" />
        <feMerge>
          <feMergeNode in="paper" />
          <feMergeNode in="shade" />
          <feMergeNode in="lines" />
        </feMerge>
      </filter>
      <symbol id="gn-paper" viewBox="0 0 220 307">
        <path d={FIELD} fill="none" stroke="#7fb2e6" strokeWidth="0.6" opacity="0.8" />
        {/* Numero du dessin cle, entoure au crayon rouge */}
        <path d="M24 38 C30 30 46 31 47 39 C48 47 34 50 27 46 C22 43 22 39 26 35" fill="none" stroke="#d2343c" strokeWidth="1.1" strokeLinecap="round" />
      </symbol>
      <symbol id="gn-sheet" viewBox="0 0 220 307">
        {/* Trous de la barre de registre */}
        {[
          [62, 12, 18, 6.4],
          [149, 12, 18, 6.4],
        ].map(([x, y, w, h]) => (
          <rect key={x} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill="#1c1a18" stroke="#000" strokeOpacity="0.4" strokeWidth="0.6" />
        ))}
        <circle cx="110" cy="12" r="4.4" fill="#1c1a18" stroke="#000" strokeOpacity="0.4" strokeWidth="0.6" />
        {/* Cartouche de la feuille, imprime en bleu */}
        <rect x="10" y="262" width="200" height="38" fill="#f8f6ef" stroke="#4f86c6" strokeWidth="0.8" />
        <path d="M10 274 H210 M160 262 V300" stroke="#4f86c6" strokeWidth="0.5" />
      </symbol>
    </>
  );
}

export function Genga({ card }: P) {
  return (
    <div className="sk sk-gn">
      <Win x={0} y={0} w={220} h={307} className="gn-line">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="gn-guides">
        <use href="#gn-paper" />
        <text x="35" y="42.4" textAnchor="middle" fontSize="8.6" className="gn-red">
          A1
        </text>
      </Layer>
      <Win x={0} y={0} w={220} h={307} className="gn-color">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gn-edge" />
      <i className="gn-light" />
      <Layer>
        <use href="#gn-sheet" />
      </Layer>
      <div className="gn-lab gn-lab-t">作品 / TITRE</div>
      <div className="gn-lab gn-lab-c">役 / PERSO</div>
      <div className="gn-lab gn-lab-n">CUT</div>
      <div className="gn-title fr-line">{card.anime || "—"}</div>
      <div className="gn-name fr-line" style={{ fontSize: fit(card.name, 1.5, 14, 0.95) }}>
        {card.name}
      </div>
      <div className="gn-cut">{rankTxt(card.rank).replace("#", "")}</div>
    </div>
  );
}
