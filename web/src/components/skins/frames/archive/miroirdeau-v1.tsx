import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./miroirdeau-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir d'eau » (id metro), version du 2026-12-11.
// Remplace l'Arabesque (archivee dans frames/archive/).
// Le perso se reflete dans une nappe d'eau immobile : sous la ligne d'eau
// (70 % de la hauteur), l'image est retournee, assombrie et teintee de
// bleu, ondulee par un filtre SVG fixe, avec de fines rides de lumiere.
// Le nom est pose sur la ligne d'eau et se reflete lui aussi dessous.
// L'anime et le rang sont en bas, sur l'eau sombre.
// Difference avec le Mirage (desert, reflet etroit sous l'horizon) : ici
// le reflet occupe un tiers de la carte et c'est l'eau qui vit.
// Animation : a l'apparition l'eau se pose ; le reflet ondule doucement ;
// toutes les 7 s trois gouttes tombent l'une apres l'autre et ouvrent
// des ronds dans l'eau. Un reflet de lumiere suit la souris sur l'eau.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Gouttes : position de l'impact (%), retard dans le cycle */
const DROPS = [
  { x: 22, y: 79, d: 0 },
  { x: 76, y: 86, d: 1.6 },
  { x: 44, y: 83, d: 3.4 },
];

export function MiroirDeauDefs(): ReactElement {
  return (
    <filter id="me-wave" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves="2" seed="8" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function MiroirDeau({ card }: P) {
  const size = fit(card.name, 2, 12, 1.1);
  return (
    <div className="sk sk-me">
      <Win x={0} y={0} w={220} h={307} className="me-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le reflet, sous la ligne d'eau */}
      <div className="me-mirror">
        <div className="me-flip">
          <Win x={0} y={0} w={220} h={307} className="me-refl">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
        </div>
        <i className="me-tint" />
        <i className="me-spec" />
        {DROPS.map((d, i) => (
          <i key={i} className="me-ring" style={{ left: `${d.x}%`, top: `${d.y}%`, animationDelay: `${d.d}s` } as CSSProperties} />
        ))}
      </div>
      {DROPS.map((d, i) => (
        <i key={i} className="me-drop" style={{ left: `${d.x}%`, top: `${d.y}%`, animationDelay: `${d.d}s` } as CSSProperties} />
      ))}
      <i className="me-line" />
      <div className="me-name fr-line" style={{ fontSize: size }}>
        {card.name}
      </div>
      <div className="me-echo fr-line" style={{ fontSize: size }} aria-hidden>
        {card.name}
      </div>
      <div className="me-foot">
        <span className="me-anime fr-line">{card.anime || "—"}</span>
        <span className="me-rank">{rankTxt(card.rank)}</span>
      </div>
    </div>
  );
}
