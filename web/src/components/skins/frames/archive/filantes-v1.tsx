import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./filantes-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Etoiles filantes » (id photomaton), version du 2026-12-11.
// Remplace le Miroir rococo (archive dans frames/archive/).
// La semaine tombe au pic des Perseides (12 aout) : le perso sous une nuit
// d'ete. L'image passe au bleu de nuit, le haut fond dans un ciel etoile,
// et des etoiles filantes jaillissent toutes du meme point (le radiant,
// en haut a droite), comme dans une vraie pluie d'etoiles. Une etoile
// brillante en haut a gauche porte le rang, relie par un trait fin comme
// sur une carte du ciel. Le nom en bas, en italique fin, comme un voeu.
// Animation : a l'apparition la nuit tombe et les etoiles s'allument ;
// en boucle, des filantes passent a des moments decales, et toutes les
// 9 s un bolide eclaire la carte. Les etoiles suivent la souris en
// parallaxe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Champ d'etoiles, rendu une fois */
function field(seed: number, n: number, rMax: number) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = (r() * 220).toFixed(1);
    const y = (r() * 307).toFixed(1);
    const rad = (0.25 + r() * rMax).toFixed(2);
    const o = (0.35 + r() * 0.65).toFixed(2);
    s += `<circle cx='${x}' cy='${y}' r='${rad}' fill='#fff' opacity='${o}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='220' height='307'>${s}</svg>`);
}
const FAR = field(7, 140, 0.35);
const NEAR = field(19, 40, 0.7);

/** Etoiles filantes : depart (en % de la carte), angle depuis le radiant, longueur, retard */
const METEORS = [
  { x: 70, y: 6, a: 152, len: 7, d: 0 },
  { x: 92, y: 24, a: 128, len: 6, d: 2.3 },
  { x: 48, y: 2, a: 166, len: 8, d: 4.1 },
  { x: 86, y: 42, a: 118, len: 5, d: 6.6 },
];
/** Etoiles qui scintillent (x, y en %, taille en em) */
const TWINKLES = [
  { x: 9, y: 12, s: 1.3 },
  { x: 33, y: 5, s: 0.8 },
  { x: 62, y: 15, s: 0.9 },
  { x: 81, y: 9, s: 1.1 },
  { x: 7, y: 38, s: 0.8 },
  { x: 94, y: 56, s: 0.9 },
];

export function FilantesDefs(): ReactElement {
  return <></>;
}

export function Filantes({ card }: P) {
  return (
    <div className="sk sk-ef" style={{ "--ef-far": FAR, "--ef-near": NEAR } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="ef-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ef-night" />
      <i className="ef-stars ef-far" />
      <i className="ef-stars ef-near" />
      {TWINKLES.map((t, i) => (
        <i
          key={i}
          className="ef-tw"
          style={{ left: `${t.x}%`, top: `${t.y}%`, fontSize: `${t.s}em`, animationDelay: `${-i * 0.9}s` } as CSSProperties}
        />
      ))}
      {METEORS.map((m, i) => (
        <i key={i} className="ef-m" style={{ left: `${m.x}%`, top: `${m.y}%`, rotate: `${m.a}deg`, "--len": `${m.len}em`, animationDelay: `${m.d}s` } as CSSProperties}>
          <i />
        </i>
      ))}
      <i className="ef-m ef-bolide" style={{ left: "99%", top: "5%", rotate: "163deg", "--len": "12em" } as CSSProperties}>
        <i />
      </i>
      <i className="ef-flash" />
      <div className="ef-label">
        <i className="ef-lead" />
        <span className="ef-rank">{rankTxt(card.rank)}</span>
      </div>
      <div className="ef-wish">
        <div className="ef-name fr-line" style={{ fontSize: fit(card.name, 2.1, 12, 1.15) }}>
          {card.name}
        </div>
        <div className="ef-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
