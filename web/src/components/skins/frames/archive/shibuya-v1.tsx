import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./shibuya-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Shibuya » (id radio, fin juillet), version 1 du 2026-12-20.
// Remplace Remaster (Sigeir 3, Urrikki 1 : l'image abimee en pixels).
// Lecon du 20/12 : scene en vraie 3D, et le perso jamais abime.
// Le moment : au carrefour de Shibuya la nuit, l'ecran geant s'allume, et
// c'est le perso ; on remonte la rue jusqu'a lui.
// Planche de tendance : rue etroite entre deux rangees d'immeubles, enseignes
// verticales, fenetres, ecran geant au bout, passage pieton mouille qui
// reflete l'ecran, parapluies devant nous, ciel violet.
// Construction en perspective CSS : l'ecran a z = 0 et taille reelle, les deux
// facades le long de la rue, le sol, la foule a z = 40em.
// Boucle de 16 s : l'ecran affiche le logo, s'allume sur le perso, on avance,
// on reste, on recule.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Sign = readonly [text: string, along: number, y: number, color: string];

const R = rng(328);
/** enseignes : texte, position le long de la rue, hauteur, couleur */
const SIGNS: Sign[] = [
  ["ラーメン", 4, 24, "#ff3b5c"],
  ["喫茶店", 13, 11, "#ffd23a"],
  ["居酒屋", 22, 28, "#3affc8"],
  ["ガチャ", 32, 14, "#ff7ae0"],
  ["漫画", 43, 30, "#57b6ff"],
  ["映画館", 52, 18, "#ff9a3a"],
];
const SIGNS_R: Sign[] = [
  ["漫画", 4, 14, "#57b6ff"],
  ["寿司", 13, 30, "#ff5a3a"],
  ["ゲーム", 22, 12, "#b58cff"],
  ["薬局", 32, 28, "#4dff8a"],
  ["カード", 42, 15, "#ffd23a"],
  ["ラーメン", 52, 26, "#ff3b5c"],
];

/** fenetres allumees des facades, en une image */
const WINDOWS = (() => {
  const c = ["#ffe3a0", "#fff4d0", "#9fd8ff", "#ffc27a"];
  let s = "";
  for (let y = 0; y < 22; y++)
    for (let x = 0; x < 20; x++)
      if (R() < 0.5) s += `<rect x='${x * 10 + 1.5}' y='${y * 10 + 2}' width='7' height='5.4' fill='${c[Math.floor(R() * 4)]}' opacity='${(0.25 + R() * 0.7).toFixed(2)}'/>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 220' preserveAspectRatio='none'>${s}</svg>`)}")`;
})();

/** un passant de dos sous son parapluie : toile, baleines, epaules dessous */
function Person({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-15 42 Q-14 24 0 22 Q14 24 15 42 L20 96 H11 L10 124 H2 L0 98 L-2 124 H-10 L-11 96 H-20 Z" fill="#07060f" />
      <path d="M-14.500 40 L-19.500 95 M14.500 40 L19.500 95" stroke="#ff9ad8" strokeWidth="1" opacity="0.5" />
      <circle cx="0" cy="14" r="8" fill="#07060f" />
      <path d="M-34 8 Q-30 -24 0 -27 Q30 -24 34 8 Q28.5 3 22.7 8 Q17 3 11.3 8 Q5.6 3 0 8 Q-5.6 3 -11.3 8 Q-17 3 -22.7 8 Q-28.5 3 -34 8 Z" fill={c} />
      <path d="M0 -27 V8 M0 -27 Q-18 -18 -22.7 8 M0 -27 Q18 -18 22.7 8 M0 -27 Q-8 -14 -11.3 8 M0 -27 Q8 -14 11.3 8" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="0.9" />
      <path d="M-34 8 Q-30 -24 0 -27 Q30 -24 34 8" fill="none" stroke="#ffd9f4" strokeWidth="1.3" opacity="0.75" />
    </g>
  );
}

const CROWD: [number, number, number, string][] = [
  [58, 40, 0.75, "#2b2350"],
  [128, 34, 0.68, "#5a1f48"],
  [366, 36, 0.68, "#1f3a5e"],
  [436, 42, 0.76, "#2b2350"],
  [22, 70, 1.1, "#17294a"],
  [104, 82, 1.02, "#3c1a3c"],
  [396, 80, 1.02, "#b3203c"],
  [474, 72, 1.1, "#1a1a36"],
];

function Signs({ list, side }: { list: Sign[]; side: "left" | "right" }) {
  return (
    <>
      {list.map(([t, x, y, c], i) => (
        <b key={i} style={{ [side]: `${x}em`, top: `${y}em`, "--n": c, animationDelay: `${-i * 1.7}s` } as CSSProperties}>
          <span>{t}</span>
        </b>
      ))}
    </>
  );
}

export function Shibuya({ card, day }: P) {
  const win = { "--w": WINDOWS } as CSSProperties;
  return (
    <div className="sk sk-zs">
      <div className="zs-cam">
        <div className="zs-tower" style={win} />
        <div className="zs-screen">
          <Win x={0} y={0} w={220} h={307} className="zs-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="zs-led" />
          <div className="zs-tick">
            <div className="zs-live">
              <b>EN DIRECT</b>
              <span>J{day}</span>
            </div>
            <div className="zs-name fr-line" style={{ fontSize: fit(card.name, 2.2, 10.5, 1.15) }}>
              {card.name.toUpperCase()}
            </div>
            <div className="zs-info fr-line">
              {rankTxt(card.rank)} · {card.anime || "—"}
            </div>
          </div>
          <div className="zs-ident">ラカマ</div>
        </div>
        <div className="zs-side zs-l" style={win}>
          <Signs list={SIGNS} side="left" />
        </div>
        <div className="zs-side zs-r" style={win}>
          <Signs list={SIGNS_R} side="right" />
        </div>
        <div className="zs-street">
          <i />
        </div>
        <svg className="zs-crowd" viewBox="0 0 494 200" aria-hidden>
          {CROWD.map(([x, y, s, c], i) => (
            <Person key={i} x={x} y={y} s={s} c={c} />
          ))}
        </svg>
      </div>
      <i className="zs-rain" />
    </div>
  );
}
