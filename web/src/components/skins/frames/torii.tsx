import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./torii.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Les mille torii » (id billet), 2026-12-20. Remplace Quai de metro,
// juge pas beau (cadre de ceramique orange et plaque bleue : un jouet).
// Le perso est l'esprit qui attend au bout de l'allee : on avance sous une
// enfilade de torii vermillon, dans un bois de cedres embrume, vers une lueur ;
// la lueur s'ouvre sur lui, sous la derniere porte, celle qui porte la corde
// sacree. Son nom est au pinceau sur une plaquette votive en bois (ema).
// Reference : l'allee de Fushimi Inari, a Kyoto.
// Portes, foret, dalles et plaquette sont de vrais rendus 3D (src/assets/cartes,
// torii-*.webp) ; chaque porte est un plan de la scene en perspective CSS.
// Boucle de 16 s : on avance, on reste, on recule.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EYE = 40;
const FAR = 150;
const GATES = 12;

/** avance : rapide au loin, douce a l'arrivee ; le recul est l'inverse */
const pts = (f: (t: number) => number) => `linear(${Array.from({ length: 41 }, (_, i) => f(i / 40).toFixed(4)).join(",")})`;
const avance = (t: number) => {
  const e = t * t * (3 - 2 * t);
  const s0 = EYE / (EYE + FAR);
  const geo = (EYE * (1 / Math.pow(s0, 1 - e) - 1)) / FAR;
  return 1 - (0.55 * geo + 0.45 * (1 - e));
};
const CAMERA = `
@keyframes rr-cam {
  0%, 3% { transform: translateZ(-${FAR}em); animation-timing-function: ${pts(avance)}; }
  36%, 85% { transform: translateZ(0); animation-timing-function: ${pts((t) => 1 - avance(1 - t))}; }
  100% { transform: translateZ(-${FAR}em); }
}`;

export function Torii({ card, day, seed }: P) {
  return (
    <div className="sk sk-rr">
      <style>{CAMERA}</style>
      <i className="rr-foret" />
      <div className="rr-cam">
        <div className="rr-sol" />
        <div className="rr-esprit">
          <Win x={0} y={0} w={220} h={307} className="rr-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="rr-bord" />
          <i className="rr-lueur" />
        </div>
        <i className="rr-porte rr-fin" />
        <div className="rr-ema">
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.2, 11, 1.05) }}>
            {card.name}
          </b>
          <span className="fr-line">{card.anime || "—"}</span>
          <small>
            {rankTxt(card.rank)} &nbsp;·&nbsp; jour {day} sur 7
          </small>
        </div>
        {Array.from({ length: GATES }, (_, i) => (
          <i key={i} className="rr-porte" style={{ transform: `translateZ(${(i + 1) * 12}em) scale(1.12)` }} />
        ))}
        {[47, 83, 119].map((z) => (
          <i key={z} className="rr-brume" style={{ transform: `translateZ(${z}em)` }} />
        ))}
      </div>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className="rr-feu" style={{ "--x": `${((seed >> i) % 7) * 0.3 + (i % 2 ? 19.2 : 0.7)}em`, "--y": `${6 + ((i * 37) % 23)}em`, "--d": `${-i * 1.3}s`, "--s": 0.5 + ((i * 13) % 7) / 9 } as CSSProperties} />
      ))}
    </div>
  );
}
