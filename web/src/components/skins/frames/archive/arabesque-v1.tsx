import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import "./arabesque-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Arabesque » (id metro), version du 2026-12-08.
// Un arc outrepasse (en fer a cheval) aux claveaux alternes rouges et
// creme, dans son alfiz, sur un mur de zellige a etoiles. L'image est vue
// a travers l'arc ; deux lanternes ciselees se balancent dans les
// ecoincons. Le nom est sur la bande de stuc. Le jour : sept etoiles a
// huit branches, une de plus s'allume chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const A = { cx: 110, cy: 104, r: 78, a0: 155, a1: 385, bottom: 236 };
const BOX = { x: 32, y: 26, w: 156, h: 210 };
const pt = (deg: number, r: number): [number, number] => [A.cx + r * Math.cos((deg * Math.PI) / 180), A.cy + r * Math.sin((deg * Math.PI) / 180)];
const ARCH_PTS: [number, number][] = (() => {
  const start = pt(A.a0, A.r);
  const end = pt(A.a1, A.r);
  const pts: [number, number][] = [[start[0], A.bottom]];
  for (let i = 0; i <= 30; i++) pts.push(pt(A.a0 + ((A.a1 - A.a0) * i) / 30, A.r));
  pts.push([end[0], A.bottom]);
  return pts;
})();
const ARCH_D = `M${ARCH_PTS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
const ARCH_CLIP = `polygon(${ARCH_PTS.map(([x, y]) => `${(((x - BOX.x) / BOX.w) * 100).toFixed(1)}% ${(((y - BOX.y) / BOX.h) * 100).toFixed(1)}%`).join(", ")})`;
/** Claveaux : 21 coins entre r et r + 18 */
const VOUSSOIRS = Array.from({ length: 21 }, (_, i) => {
  const s = A.a0 + ((A.a1 - A.a0) * i) / 21;
  const e = A.a0 + ((A.a1 - A.a0) * (i + 1)) / 21;
  const [x1, y1] = pt(s, A.r), [x2, y2] = pt(e, A.r), [x3, y3] = pt(e, A.r + 18), [x4, y4] = pt(s, A.r + 18);
  return { d: `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} L${x4.toFixed(1)} ${y4.toFixed(1)} Z`, red: i % 2 === 0 };
});

export function ArabesqueDefs(): ReactElement {
  return (
    <>
      <pattern id="jl-zellige" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#f4ecd8" />
        <polygon points={starPts(10, 10, 8, 8.4, 5)} fill="#1a6a5a" stroke="#14201c" strokeWidth="0.5" />
        <polygon points={starPts(10, 10, 8, 3.6, 2.4)} fill="#e8c050" />
        {[[0, 0], [20, 0], [0, 20], [20, 20]].map(([x, y], i) => (
          <polygon key={i} points={starPts(x, y, 4, 3.4, 1.6, 0)} fill="#2a4a9a" />
        ))}
      </pattern>
      <linearGradient id="jl-stucco" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fbf4e2"], [1, "#e8dcc0"]]} />
      </linearGradient>
      <radialGradient id="jl-glow" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "rgba(255,210,120,0.7)"], [1, "rgba(255,210,120,0)"]]} />
      </radialGradient>
      <symbol id="jl-wall" viewBox="0 0 220 307">
        <path d={`${FULL} ${ARCH_D}`} fillRule="evenodd" fill="url(#jl-zellige)" />
        {/* Alfiz */}
        <path d="M6 160 V4 H214 V160" fill="none" stroke="#c8a050" strokeWidth="3" />
        <path d="M10 160 V8 H210 V160" fill="none" stroke="#14201c" strokeWidth="0.6" />
        {/* Claveaux */}
        {VOUSSOIRS.map((v, i) => (
          <path key={i} d={v.d} fill={v.red ? "#b8321e" : "#f0dcb0"} stroke="#6a1a0a" strokeWidth="0.4" />
        ))}
        <path d={ARCH_D} fill="none" stroke="#c8a050" strokeWidth="1.4" />
        {/* Jambages */}
        {[ARCH_PTS[0][0], ARCH_PTS[ARCH_PTS.length - 1][0]].map((x, i) => (
          <rect key={i} x={i ? x : x - 8} y="137" width="8" height="99" fill="#f0dcb0" stroke="#6a1a0a" strokeWidth="0.4" />
        ))}
        {/* Bande de stuc */}
        <rect x="8" y="242" width="204" height="36" fill="url(#jl-stucco)" stroke="#c8a050" strokeWidth="1.4" />
        <path d="M12 246 H208 M12 274 H208" stroke="#b8321e" strokeWidth="0.5" strokeDasharray="3 1.5" />
      </symbol>
    </>
  );
}

function Lantern({ x }: { x: number }) {
  return (
    <>
      <path d={`M${x} 8 V30`} stroke="#3a2a10" strokeWidth="0.6" />
      <circle cx={x} cy="46" r="14" fill="url(#jl-glow)" className="jl-glow" />
      <path d={`M${x - 3} 30 H${x + 3} L${x + 7} 38 L${x + 6} 52 L${x} 58 L${x - 6} 52 L${x - 7} 38 Z`} fill="#c8a050" stroke="#5a3a10" strokeWidth="0.6" />
      <path d={`M${x - 4} 40 H${x + 4} V50 H${x - 4} Z`} fill="#ffd880" />
      <path d={`M${x} 40 V50 M${x - 4} 45 H${x + 4}`} stroke="#5a3a10" strokeWidth="0.5" />
    </>
  );
}

export function Arabesque({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jl">
      <Win x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} style={{ clipPath: ARCH_CLIP }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jl-wall" />
      </Layer>
      <Layer className="jl-live">
        {[22, 198].map((x, i) => (
          <g key={x} className="jl-lantern" style={{ transformOrigin: `${x}px 8px`, "--i": i } as CSSProperties}>
            <Lantern x={x} />
          </g>
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <polygon key={i} points={starPts(56 + i * 18, 292, 8, 6, 3.4)} fill={i < d ? "#e8c050" : "#3a4a44"} stroke={i < d ? "#8a5a10" : "#14201c"} strokeWidth="0.5" className={i < d ? "jl-star on" : "jl-star"} />
        ))}
      </Layer>
      <div className="jl-rank">{rankTxt(card.rank)}</div>
      <div className="jl-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="jl-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
