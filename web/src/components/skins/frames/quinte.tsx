import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt } from "./kit";
import "./quinte.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Quinte royale » (id epiphanie), version 1 du 2026-12-16.
// Remplace Galette des rois (1/4). Le roi de la table : le perso abat la
// meilleure main du poker, la quinte flush royale.
// Planche de tendance : les cinq cartes 10, valet, dame, roi, as de coeur
// ouvertes en eventail tenues en main, le tapis vert, la lumiere de la lampe au-dessus de la table,
// l'annonce doree « QUINTE FLUSH ROYALE », le pot gagne.
// Construction :
//   - l'image plein cadre, eclairee par la lampe, le bas qui tombe dans le
//     vert du tapis ;
//   - en haut, l'annonce doree ; en bas a droite, le pot (le rang) ;
//   - en bas, l'eventail des cinq cartes, le nom du joueur au-dessus.
// Animations :
//   - entree : l'eventail s'ouvre carte par carte ;
//   - boucle : les cartes se soulevent l'une apres l'autre, un reflet passe,
//     l'annonce brille ;
//   - survol : l'eventail s'ouvre plus grand.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HAND = ["10", "V", "D", "R", "A"];
const ANG = [-30, -15, 0, 15, 30];
const HEART = "M0 -2.2 C-1.4 -4.4 -4.6 -3.6 -4.4 -1 C-4.2 1.2 -1.6 2.8 0 4.4 C1.6 2.8 4.2 1.2 4.4 -1 C4.6 -3.6 1.4 -4.4 0 -2.2 Z";

export function Quinte({ card, day }: P) {
  return (
    <div className="sk sk-qf">
      <Win x={0} y={0} w={220} h={307} className="qf-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="qf-lamp" />
      <div className="qf-call">QUINTE FLUSH ROYALE</div>
      <Layer className="qf-table">
        {HAND.map((v, i) => (
          <g key={v} className="qf-card" style={{ "--a": `${ANG[i]}deg`, animationDelay: `${0.15 + i * 0.09}s` } as CSSProperties}>
            <g className="qf-lift" style={{ animationDelay: `${1.2 + i * 0.12}s` }}>
            <rect x="89" y="242" width="42" height="60" rx="4" fill="#fbfaf6" stroke="#2a2a2a" strokeWidth="0.6" />
            <text x="93" y="254" className="qf-idx">
              {v}
            </text>
            <path d={HEART} transform="translate(96.5 261) scale(0.85)" fill="#d0202a" />
            <text x="110" y="283" className="qf-big" textAnchor="middle">
              {v}
            </text>
            <path d={HEART} transform="translate(110 292) scale(0.85)" fill="#d0202a" opacity={i === 4 ? 0 : 1} />
            {i === 4 && <path d={HEART} transform="translate(110 274) scale(2.9)" fill="#d0202a" />}
            </g>
          </g>
        ))}
      </Layer>
      <i className="qf-gloss" />
      <div className="qf-pot">
        POT <b>{rankTxt(card.rank).replace("#", "")} 000</b>
      </div>
      <div className="qf-txt">
        <div className="qf-name fr-line" style={{ fontSize: fit(card.name, 1.45, 12, 0.9) }}>
          {card.name}
        </div>
        <div className="qf-anime fr-line">
          {card.anime || "—"} · table {day}
        </div>
      </div>
    </div>
  );
}
