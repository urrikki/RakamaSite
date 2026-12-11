import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, chamfer, fit, rankTxt, rrect, starPts } from "../kit";
import "./joaillerie-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Joaillerie » (id kintsugi), version du 2026-12-08.
// Un ecrin ouvert : velours capitonne bordeaux, satin creme sous le
// couvercle. L'image est sertie comme une grosse pierre taillee en
// octogone, dans une monture d'or a griffes ; des eclats de lumiere
// passent sur les facettes. Sept petites pierres sous la monture
// s'allument une par jour ; le nom est grave sur la plaque de l'ecrin.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const GEM = { x: 38, y: 40, w: 144, h: 172, c: 20 };
const GEM_D = chamfer(GEM.x, GEM.y, GEM.w, GEM.h, GEM.c);
const BEZEL_D = chamfer(GEM.x - 6, GEM.y - 6, GEM.w + 12, GEM.h + 12, GEM.c + 3);
const PRONGS: [number, number, number][] = [
  [GEM.x + GEM.c / 2 - 2, GEM.y + GEM.c / 2 - 2, -45],
  [GEM.x + GEM.w - GEM.c / 2 + 2, GEM.y + GEM.c / 2 - 2, 45],
  [GEM.x + GEM.w - GEM.c / 2 + 2, GEM.y + GEM.h - GEM.c / 2 + 2, 135],
  [GEM.x + GEM.c / 2 - 2, GEM.y + GEM.h - GEM.c / 2 + 2, -135],
];
const STONES = ["#e0284a", "#2a8ad8", "#3ac070", "#f0b030", "#a050e0", "#30c8d0", "#f4f4ff"];
const GLINTS: [number, number, number][] = [
  [52, 56, 0],
  [170, 98, 1.1],
  [64, 196, 2.3],
  [160, 200, 3.1],
];

export function JoaillerieDefs(): ReactElement {
  return (
    <>
      <pattern id="ku-quilt" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="22" height="22" fill="#6a0c22" />
        <rect width="22" height="22" fill="none" stroke="#3a0412" strokeWidth="1.4" />
        <rect x="1" y="1" width="20" height="20" fill="none" stroke="#8a1a34" strokeWidth="0.6" opacity="0.7" />
        <circle cx="0" cy="0" r="1.8" fill="#e0b860" />
      </pattern>
      <radialGradient id="ku-shade" cx="50%" cy="45%" r="70%">
        <Stops s={[[0, "rgba(0,0,0,0)"], [1, "rgba(20,0,6,0.6)"]]} />
      </radialGradient>
      <linearGradient id="ku-satin" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#e8dcc4"], [0.3, "#fff8ea"], [0.5, "#d8c8a8"], [0.75, "#fff4e0"], [1, "#d0c0a0"]]} />
      </linearGradient>
      <linearGradient id="ku-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff4b8"], [0.3, "#d8a030"], [0.55, "#fff0a0"], [0.8, "#a07010"], [1, "#e8c060"]]} />
      </linearGradient>
      <linearGradient id="ku-box" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a0a14"], [1, "#16040a"]]} />
      </linearGradient>
      <symbol id="ku-case" viewBox="0 0 220 307">
        <path d={`${FULL} ${GEM_D}`} fillRule="evenodd" fill="url(#ku-quilt)" />
        <path d={`${FULL} ${GEM_D}`} fillRule="evenodd" fill="url(#ku-shade)" />
        {/* Satin du couvercle */}
        <path d="M0 0 H220 V20 Q110 30 0 20 Z" fill="url(#ku-satin)" />
        <path d="M0 20 Q110 30 220 20" fill="none" stroke="#a88a50" strokeWidth="0.8" />
        {/* Monture d'or */}
        <path d={`${BEZEL_D} ${GEM_D}`} fillRule="evenodd" fill="url(#ku-gold)" />
        <path d={BEZEL_D} fill="none" stroke="#7a5008" strokeWidth="0.6" />
        <path d={GEM_D} fill="none" stroke="#7a5008" strokeWidth="0.8" />
        {PRONGS.map(([x, y, a], i) => (
          <path key={i} d="M-5 4 Q0 -8 5 4 Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="url(#ku-gold)" stroke="#7a5008" strokeWidth="0.5" />
        ))}
        {/* Devant de l'ecrin et plaque */}
        <path d="M0 246 H220 V307 H0 Z" fill="url(#ku-box)" />
        <path d="M0 246 H220" stroke="#e0b050" strokeWidth="1.6" />
        <path d={rrect(28, 254, 164, 30, 3)} fill="url(#ku-gold)" stroke="#7a5008" strokeWidth="0.6" />
        <path d={rrect(32, 257, 156, 24, 2)} fill="none" stroke="#8a6010" strokeWidth="0.4" />
      </symbol>
    </>
  );
}

export function Joaillerie({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ku">
      <Win x={GEM.x} y={GEM.y} w={GEM.w} h={GEM.h} className="ku-gem">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="ku-facet" />
      </Win>
      <Layer>
        <use href="#ku-case" />
      </Layer>
      <Layer className="ku-live">
        {/* Pierres du jour */}
        {STONES.map((c, i) => {
          const x = 50 + i * 20;
          return (
            <g key={i} transform={`translate(${x} 230)`}>
              <path d="M-6 0 L-3 -4 H3 L6 0 L0 7 Z" fill={i < d ? c : "#3a1a24"} stroke={i < d ? "#fff" : "#7a5060"} strokeWidth="0.4" />
              {i < d && <path d="M-3 -4 L0 0 L3 -4 M-6 0 H6" fill="none" stroke="#fff" strokeWidth="0.3" opacity="0.7" />}
            </g>
          );
        })}
        {GLINTS.map(([x, y, dl], i) => (
          <polygon key={i} className="ku-glint" style={{ "--dl": `${dl}s` } as CSSProperties} points={starPts(x, y, 4, 7, 1)} fill="#fff" />
        ))}
      </Layer>
      <div className="ku-rank">{rankTxt(card.rank)}</div>
      <div className="ku-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ku-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
