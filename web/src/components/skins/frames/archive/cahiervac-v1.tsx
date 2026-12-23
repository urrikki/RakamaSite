import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./cahiervac-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cahier de vacances » (id passeport, debut juillet), version 1
// du 2026-12-19. Remplace Bonus de connexion (1/1 : un ecran pose sur une
// image intacte).
// Lecon du 19/12 : un format reconnu en une seconde, qui transforme l'image.
// Ici la page de coloriage : le perso au trait noir sur papier blanc, et le
// crayon de couleur qui lui rend ses couleurs.
// Planche de tendance : trait noir a colorier, hachures de crayon qui
// laissent du blanc, crayon de couleur, consigne de l'exercice, lignes
// Seyes et marge rouge, nom ecrit a l'encre bleue, note au stylo rouge
// entouree, gommette etoile.
// Construction :
//   - le trait : difference de deux flous de l'image, en noir sur blanc ;
//   - par-dessus, l'image en couleur, vue a travers des hachures de crayon ;
//     la couleur s'arrete sur une hachure, la ou travaille le crayon ;
//   - en haut la consigne, en bas les lignes Seyes avec le nom et la note.
// Animations :
//   - entree : la page est au trait, le crayon colorie ;
//   - boucle de 16 s : il colorie tout, puis la page recommence ;
//   - survol : la souris avance le coloriage.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function CahierVacDefs() {
  return (
    <>
      <filter id="yb-line" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="g" />
        <feGaussianBlur in="g" stdDeviation="0.5" result="a" />
        <feGaussianBlur in="g" stdDeviation="2" result="b" />
        <feComposite in="a" in2="b" operator="arithmetic" k1="0" k2="9" k3="-9" k4="1.12" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.1 0.12 0.4 0.95 1" />
          <feFuncG type="table" tableValues="0.1 0.12 0.4 0.95 1" />
          <feFuncB type="table" tableValues="0.14 0.16 0.43 0.95 1" />
        </feComponentTransfer>
      </filter>
      <linearGradient id="yb-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f7dcb0" />
        <stop offset="0.5" stopColor="#e8bf86" />
        <stop offset="1" stopColor="#b98748" />
      </linearGradient>
    </>
  );
}

/** Masque : un long zigzag de crayon, traits paralleles au front, avec des blancs entre deux passages */
const HATCH = (() => {
  const r = rng(5);
  const n = [0.819, 0.574]; // sens de progression du coloriage
  const t = [-0.574, 0.819]; // sens des traits
  let d = "";
  for (let k = 0; k <= 92; k++) {
    const s = -182 + k * 4 + (r() - 0.5) * 1.6;
    const len = (k % 2 ? 1 : -1) * (205 + r() * 30);
    const x = 110 + n[0] * s + t[0] * len;
    const y = 153.5 + n[1] * s + t[1] * len;
    d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><path d='${d}' fill='none' stroke='#000' stroke-width='4' stroke-linejoin='round'/><path d='${d}' fill='none' stroke='#000' stroke-opacity='.72' stroke-width='7' stroke-linejoin='round'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

const NOTES = ["Très bien !", "Bravo !", "Excellent !", "Beau travail !", "Parfait !", "Continue !", "Champion !"];

export function CahierVac({ card, day }: P) {
  const grade = Math.max(14, 20 - Math.floor(Math.log10(card.rank ?? 6000) * 1.4));
  return (
    <div className="sk sk-yb" style={{ "--yb-hatch": HATCH } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="yb-trait">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="yb-color">
        <Win x={0} y={0} w={220} h={307} className="yb-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <div className="yb-hand">
        <svg className="yb-pen" viewBox="0 0 280 20" aria-hidden>
          <path d="M0 10 L9 6.4 V13.6 Z" fill="#e0352f" />
          <path d="M7 7.2 L30 1 Q33 4 30 7 Q33.5 10 30 13 Q33 16 30 19 L7 12.8 Q8.6 10 7 7.2 Z" fill="url(#yb-wood)" />
          <path d="M30 1 H280 V7 H30 Q33 4 30 1 Z" fill="#ff7a6a" />
          <path d="M30 7 H280 V13 H30 Q33.5 10 30 7 Z" fill="#e0352f" />
          <path d="M30 13 H280 V19 H30 Q33 16 30 13 Z" fill="#9c1b1a" />
          <path d="M32 2.2 H280" stroke="#ffd0c8" strokeWidth="1" />
          <text x="62" y="11.9" fontSize="5.4" fill="#ffe9b0" letterSpacing="0.7">RAKAMA · ROUGE 07</text>
        </svg>
      </div>
      <div className="yb-top">
        <b>{day}</b>
        <span>
          Exercice {day} · <em>Colorie ton perso.</em>
        </span>
      </div>
      <div className="yb-foot">
        <div className="yb-name fr-line" style={{ fontSize: fit(card.name, 2.15, 13, 1.25) }}>
          {card.name}
        </div>
        <div className="yb-class fr-line">
          {card.anime || "—"}
        </div>
        <div className="yb-class">
          <b>{card.rank ? `${rankTxt(card.rank).slice(1)}e` : "5000e"}</b> de la classe
        </div>
      </div>
      <div className="yb-mark">
        <Layer className="yb-ring">
          <ellipse cx="110" cy="153" rx="100" ry="138" transform="rotate(8 110 153)" pathLength="100" />
        </Layer>
        <b>{grade}/20</b>
        <small>{NOTES[(day - 1) % 7]}</small>
      </div>
    </div>
  );
}
