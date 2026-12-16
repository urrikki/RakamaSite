import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, starPts } from "../kit";
import { f2 } from "../trace";
import "./affiche-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Affiche de cirque » (id comics), version du 2026-12-13. Remplace
// le Super-heros, le Genga (1/1) et le Jukebox (3/2).
// La phrase : le perso est la tete d'affiche d'un vieux cirque ambulant.
// Construction A, une vraie affiche lithographiee. Ses codes : le titre en arc
// en lettres de cirque grasses, avec relief ; « Le Grand Cirque Rakama
// presente » au-dessus, entre deux etoiles ; le papier jauni, plie en quatre,
// au grain d'impression ; le bas de l'affiche sur le papier nu, avec la
// vedette, le numero et « tous les soirs ».
// Le nom est le titre en arc ; le rang est le numero de l'artiste ; le jour,
// la date de la representation.
// Animation : un projecteur de piste balaie l'affiche de gauche a droite. A la
// souris, il suit la main.
// Squelette : titre en arc en haut, texte sur papier en bas, rien sur les
// cotes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Arc du titre : son sommet monte quand le nom est court */
const arc = (y: number, rise: number) => `M10 ${y} Q110 ${y - rise * 2} 210 ${y}`;

export function AfficheDefs(): ReactElement {
  return (
    <>
      <path id="cq-arc" d={arc(78, 22)} />
      <path id="cq-arc-top" d={arc(36, 12)} />
    </>
  );
}

export function Affiche({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const size = Math.min(34, 196 / (card.name.length * 0.8));
  return (
    <div className="sk sk-cq">
      <Win x={0} y={0} w={220} h={307} className="cq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le papier : jauni, plie en quatre, le bas laisse nu */}
      <i className="cq-paper" />
      <i className="cq-folds" />
      {/* Le projecteur de piste */}
      <i className="cq-spot" />

      <Layer className="cq-head">
        {/* Le Grand Cirque Rakama presente, entre deux etoiles */}
        <text className="cq-pres">
          <textPath href="#cq-arc-top" startOffset="50%" textAnchor="middle">
            LE CIRQUE RAKAMA PRÉSENTE
          </textPath>
        </text>
        <polygon points={starPts(16, 34, 5, 6, 2.5)} className="cq-star" />
        <polygon points={starPts(204, 34, 5, 6, 2.5)} className="cq-star" />
        {/* Le titre en arc, avec son relief */}
        <text className="cq-name cq-name-deep" fontSize={f2(size)}>
          <textPath href="#cq-arc" startOffset="50%" textAnchor="middle">
            {card.name.toUpperCase()}
          </textPath>
        </text>
        <text className="cq-name" fontSize={f2(size)}>
          <textPath href="#cq-arc" startOffset="50%" textAnchor="middle">
            {card.name.toUpperCase()}
          </textPath>
        </text>
      </Layer>

      {/* Le bas de l'affiche, sur le papier */}
      <div className="cq-foot">
        <div className="cq-small">la vedette de</div>
        <div className="cq-anime fr-line" style={{ fontSize: fit(card.anime || "—", 1.5, 16, 0.95) }}>
          {card.anime || "—"}
        </div>
        <div className="cq-small cq-bill">
          n° {rank.replace("#", "")} · tous les soirs · jour {day}
        </div>
      </div>
    </div>
  );
}
