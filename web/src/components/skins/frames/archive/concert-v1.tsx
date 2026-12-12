import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./concert-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de la musique (id fete-de-la-musique), version du 2026-12-11.
// Remplace la Lutherie (archivee dans frames/archive/).
// Le perso est l'artiste sur scene, vu depuis la fosse : l'image prend la
// lumiere de la scene (contraste, bords teintes magenta et bleu), quatre
// faisceaux de couleur tombent des projecteurs a travers la fumee, et au
// premier plan la foule en ombres chinoises, bras leves, ecrans de
// telephone allumes, bordee de la lumiere de la scene. Le nom s'affiche
// sur la foule en grosses capitales, l'anime en tournee ; le rang et le
// voyant LIVE en haut a gauche.
// Animation : les faisceaux balaient la scene ; toutes les 6 s le beat
// tombe : flash blanc, la foule saute, les faisceaux changent de couleur.
// Les telephones scintillent ; un des faisceaux suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

type Person = { x: number; y: number; w: number; h: number; arm: number; phone: boolean };

/** Une rangee de la foule : epaules, tete, parfois un bras leve */
function row(seed: number, y: number, w: number, h: number, gap: number): Person[] {
  const r = rng(seed);
  const out: Person[] = [];
  for (let x = -6 + r() * 6; x < 230; x += gap * (0.8 + r() * 0.5)) {
    const arm = r() < 0.45 ? (r() < 0.5 ? -1 : 1) : 0;
    out.push({ x, y: y + (r() - 0.5) * 6, w: w * (0.85 + r() * 0.3), h: h * (0.9 + r() * 0.2), arm, phone: arm !== 0 && r() < 0.6 });
  }
  return out;
}
const BACK = row(13, 262, 12, 6.6, 17);
const FRONT = row(37, 282, 18, 10, 27);

function person(p: Person): string {
  const { x, y, w, h } = p;
  let d = `M${x - w} 312 C${x - w} ${y + h * 1.9} ${x - w * 0.55} ${y + h * 1.2} ${x} ${y + h * 1.2} C${x + w * 0.55} ${y + h * 1.2} ${x + w} ${y + h * 1.9} ${x + w} 312 Z `;
  d += `M${x - h} ${y} a${h} ${h} 0 1 0 ${2 * h} 0 a${h} ${h} 0 1 0 ${-2 * h} 0 Z `;
  return d;
}
/** Bras leve : du haut de l'epaule jusqu'au poing */
function arm(p: Person): string {
  const sx = p.x + p.arm * p.w * 0.62;
  const sy = p.y + p.h * 1.6;
  const hx = sx + p.arm * p.w * 0.35;
  const hy = p.y - p.h * 3.2;
  return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${(sx + p.arm * p.w * 0.5).toFixed(1)} ${((sy + hy) / 2).toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
}
const hand = (p: Person) => ({ x: p.x + p.arm * p.w * 0.97, y: p.y - p.h * 3.2 });

export function ConcertDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ct-back" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a1450" />
        <stop offset="0.25" stopColor="#140820" />
        <stop offset="1" stopColor="#0a0410" />
      </linearGradient>
      <symbol id="ct-crowd-back" viewBox="0 0 220 307">
        <g fill="url(#ct-back)">
          {BACK.map((p, i) => (
            <path key={i} d={person(p)} />
          ))}
        </g>
        <g fill="none" stroke="#1a0a2a" strokeWidth="4" strokeLinecap="round">
          {BACK.filter((p) => p.arm).map((p, i) => (
            <path key={i} d={arm(p)} />
          ))}
        </g>
      </symbol>
      <symbol id="ct-crowd-front" viewBox="0 0 220 307">
        <g fill="none" stroke="#050208" strokeWidth="6.4" strokeLinecap="round">
          {FRONT.filter((p) => p.arm).map((p, i) => (
            <path key={i} d={arm(p)} />
          ))}
        </g>
        <g fill="#050208">
          {FRONT.map((p, i) => (
            <path key={i} d={person(p)} />
          ))}
        </g>
        <g fill="#050208">
          {FRONT.filter((p) => p.arm).map((p, i) => {
            const h = hand(p);
            return <circle key={i} cx={h.x.toFixed(1)} cy={h.y.toFixed(1)} r="3.8" />;
          })}
        </g>
      </symbol>
    </>
  );
}

/** Ecrans de telephone leves, au bout des bras */
const PHONES = [...BACK, ...FRONT].filter((p) => p.phone).map(hand);

export function Concert({ card }: P) {
  return (
    <div className="sk sk-ct">
      <Win x={0} y={0} w={220} h={307} className="ct-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ct-stage" />
      <div className="ct-beams">
        <i className="ct-b1" />
        <i className="ct-b2" />
        <i className="ct-b3" />
        <i className="ct-b4" />
      </div>
      <i className="ct-smoke" />
      <Layer className="ct-back">
        <use href="#ct-crowd-back" />
      </Layer>
      <Layer className="ct-front">
        <use href="#ct-crowd-front" />
        {PHONES.map((h, i) => (
          <rect
            key={i}
            className="ct-phone"
            x={(h.x - 2.8).toFixed(1)}
            y={(h.y - 9).toFixed(1)}
            width="5.6"
            height="9"
            rx="1"
            style={{ animationDelay: `${-i * 0.7}s` } as CSSProperties}
          />
        ))}
      </Layer>
      <i className="ct-flash" />
      <div className="ct-live">
        <span>
          <i />
          LIVE
        </span>
        <b>{rankTxt(card.rank)}</b>
      </div>
      <div className="ct-title">
        <div className="ct-name fr-line" style={{ fontSize: fit(card.name, 2.1, 10, 1.15) }}>
          {card.name}
        </div>
        <div className="ct-anime fr-line">En concert · {card.anime || "—"}</div>
      </div>
    </div>
  );
}
