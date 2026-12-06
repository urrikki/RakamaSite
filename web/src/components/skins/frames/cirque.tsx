import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, starPts } from "./kit";
import "./cirque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cirque » (id pellicule) : sous le chapiteau.
// Toile rayee rouge et creme, mat central et cordages, lambrequin a
// fanions, piste en forme de stade, podium etoile, banniere du nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Fenetre en stade (piste) */
const WIN = "M58 50 H162 A36 36 0 0 1 198 86 V196 A36 36 0 0 1 162 232 H58 A36 36 0 0 1 22 196 V86 A36 36 0 0 1 58 50 Z";

/** Fanions du lambrequin */
const PENNANTS = Array.from({ length: 11 }, (_, i) => ({ x: 10 + i * 20, c: i % 2 ? "url(#ci-cream)" : "url(#ci-red)" }));

export function CirqueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ci-red" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ff4a4a"], [0.5, "#d0141c"], [1, "#7a0008"]]} />
      </linearGradient>
      <linearGradient id="ci-cream" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffaf0"], [0.5, "#f4e6c8"], [1, "#c8b48a"]]} />
      </linearGradient>
      <Mat id="ci-gold" s={[[0, "#5a3a08"], [0.18, "#d8a43a"], [0.3, "#fff0b8"], [0.46, "#b07a20"], [0.64, "#f0cd70"], [0.82, "#7a5210"], [1, "#e0b860"]]} />
      {/* Toile rayee en eventail depuis le haut du mat */}
      <pattern id="ci-stripes" width="24" height="307" patternUnits="userSpaceOnUse">
        <rect width="12" height="307" fill="#c8121a" />
        <rect x="12" width="12" height="307" fill="#f4e6c8" />
        <rect x="11" width="2" height="307" fill="#000" opacity="0.18" />
      </pattern>
      <radialGradient id="ci-shade" cx="50%" cy="0%" r="110%">
        <stop offset="0.3" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.55" />
      </radialGradient>
      <clipPath id="ci-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ci-tent" viewBox="0 0 220 307">
        <g>
          <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ci-stripes)" transform="matrix(1 0 -0.08 1 12 0)" />
          <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ci-shade)" />
          <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.14" />
        </g>
        {/* Cordages dores qui tombent du sommet */}
        <g fill="none" stroke="url(#ci-gold)" strokeWidth="1.2">
          <path d="M110 0 L8 60" />
          <path d="M110 0 L212 60" />
        </g>
        {/* Lambrequin a fanions */}
        <rect x="0" y="0" width="220" height="10" fill="url(#ci-red)" />
        <path d="M0 10 H220" stroke="url(#ci-gold)" strokeWidth="1.8" />
        {/* Piste : bordure doree et ombre */}
        <InnerShadow d={WIN} clip="ci-clip" />
        <path d={WIN} fill="none" stroke="#3a0004" strokeWidth="6" />
        <path d={WIN} fill="none" stroke="url(#ci-gold)" strokeWidth="3.4" />
        <path d={WIN} fill="none" stroke="#fff3c4" strokeWidth="0.6" opacity="0.7" />
        {/* Etoiles du podium */}
        {[30, 190].map((x, i) => (
          <polygon key={i} points={starPts(x, 244, 5, 7, 3)} fill="url(#ci-gold)" stroke="#5a3a08" strokeWidth="0.5" />
        ))}
        {/* Banniere du nom, a queues */}
        <path d="M40 252 L22 256 L30 264 L22 272 L40 274 Z" fill="#8a0a12" stroke="#3a0004" strokeWidth="0.8" />
        <path d="M180 252 L198 256 L190 264 L198 272 L180 274 Z" fill="#8a0a12" stroke="#3a0004" strokeWidth="0.8" />
        <path d="M34 248 C80 242 140 242 186 248 L186 272 C140 266 80 266 34 272 Z" fill="url(#ci-red)" stroke="url(#ci-gold)" strokeWidth="1.6" />
        <path d="M38 251 C80 245.6 140 245.6 182 251" fill="none" stroke="#fff3c4" strokeWidth="0.5" opacity="0.6" />
      </symbol>
    </>
  );
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  x: 8 + ((i * 53) % 204),
  c: ["#ffd23f", "#ff4a8a", "#3ad0ff", "#fffaf0", "#5aff9a"][i % 5],
  d: (i % 7) * 0.12,
}));

export function Cirque({ card, day }: P) {
  return (
    <div className="sk sk-cirque" style={{ "--fr-mask": CI_MASK } as CSSProperties}>
      <Win x={22} y={50} w={176} h={182} className="ci-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ci-frame">
        <use href="#ci-tent" />
      </Layer>
      <Layer className="ci-live">
        {PENNANTS.map((p, i) => (
          <path key={i} className="ci-flag" style={{ "--i": i } as CSSProperties} d={`M${p.x - 9} 10 L${p.x + 9} 10 L${p.x} 30 Z`} fill={p.c} stroke="#5a0006" strokeWidth="0.5" />
        ))}
      </Layer>
      {CONFETTI.map((c, i) => (
        <i key={i} className="ci-confetti" style={{ left: `${(c.x / 220) * 100}%`, background: c.c, animationDelay: `${c.d}s` } as CSSProperties} />
      ))}
      <div className="ci-name fr-line" style={{ fontSize: fit(card.name, 1.35, 14) }}>
        {card.name}
      </div>
      <div className="ci-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · numéro {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const CI_MASK = frameMask(WIN);
