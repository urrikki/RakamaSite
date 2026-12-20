import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./osaka.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Osaka, la nuit » (id radio), 2026-12-20. Remplace Shibuya, juge pas
// beau : facades en degrades, et de pres un cadre rose avec un bandeau rouge.
// Le perso est la plus grande enseigne du canal de Dotonbori, la ou court le
// coureur de Glico : un mur entier d'enseignes au neon qui se refletent dans
// l'eau. L'enseigne est eteinte, elle clignote, elle s'allume sur lui ; on
// traverse le canal jusqu'a elle, on reste, on recule.
// Le mur, les lampions et l'eau sont de vrais rendus 3D, eclaires par les
// neons eux-memes (src/assets/cartes, osaka-*.webp). Le reflet est la scene
// retournee sous la ligne d'eau, ondulee par un filtre.
// Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EYE = 40;
const FAR = 36;
const NEAR = 2;

const ease = (back: boolean) => {
  const a = EYE / (EYE + FAR);
  const b = EYE / (EYE + NEAR);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const e = t * t * t * (t * (t * 6 - 15) + 10);
    const s = back ? b * Math.pow(a / b, e) : a * Math.pow(b / a, e);
    const z = EYE / s - EYE;
    return ((back ? z - NEAR : FAR - z) / (FAR - NEAR)).toFixed(4);
  });
  return `linear(${pts.join(",")})`;
};
const CAMERA = `
@keyframes xv-cam {
  0%, 17% { transform: translateZ(-${FAR}em); animation-timing-function: ${ease(false)}; }
  40%, 85% { transform: translateZ(-${NEAR}em); animation-timing-function: ${ease(true)}; }
  99%, 100% { transform: translateZ(-${FAR}em); }
}`;

const LAMPIONS = [
  [-5.5, 12, 0],
  [2.5, 20, 1.1],
  [17.5, 18, 0.5],
  [25.5, 13, 1.7],
];

export function OsakaDefs() {
  return (
    <filter id="xv-onde" x="-0.02" y="-0.02" width="1.04" height="1.04" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves="2" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="17" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

function Mur({ card, day }: { card: CardT; day: number }) {
  return (
    <>
      <div className="xv-ecran">
        <Win x={0} y={0} w={220} h={307} className="xv-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="xv-noir" />
      </div>
      <i className="xv-mur" />
      <div className="xv-nom">
        <b className="fr-line" style={{ fontSize: fit(card.name, 1.75, 16, 1.05) }}>
          {card.name}
        </b>
        <span>
          <em>{rankTxt(card.rank)}</em>
          <i className="fr-line">{card.anime || "—"}</i>
          <em>Nuit {day}/7</em>
        </span>
      </div>
    </>
  );
}

export function Osaka({ card, day }: P) {
  return (
    <div className="sk sk-xv">
      <style>{CAMERA}</style>
      <div className="xv-cam">
        <div className="xv-reflet" aria-hidden>
          <div>
            <Mur card={card} day={day} />
          </div>
        </div>
        <div className="xv-eau" />
        <div className="xv-face">
          <Mur card={card} day={day} />
        </div>
        {LAMPIONS.map(([x, z, d], i) => (
          <div key={i} className="xv-lampion" style={{ left: `${x}em`, transform: `translateZ(${z}em)`, "--d": `${-d}s` } as CSSProperties}>
            <i />
          </div>
        ))}
      </div>
    </div>
  );
}
