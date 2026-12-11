import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./horlogerie-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Horlogerie » (id radio), version du 2026-12-08.
// Une montre squelette suisse : en haut, l'image sous le verre dans une
// lunette d'acier ; en bas, le mouvement a nu (platine perlee, rouages
// qui tournent, rubis, balancier qui oscille). Le nom est grave sur le
// pont d'acier. Le petit compteur a droite indique le jour, de 1 a 7.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

function gear(cx: number, cy: number, r: number, teeth: number, depth: number): string {
  const n = teeth * 4;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r - depth;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
}
const SUB = { x: 180, y: 222, r: 19 };
const RUBIES: [number, number][] = [
  [44, 220], [92, 212], [130, 238], [70, 250], [150, 210],
];

export function HorlogerieDefs(): ReactElement {
  return (
    <>
      <linearGradient id="je-steel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f4f6fa"], [0.3, "#a8b0bc"], [0.55, "#ffffff"], [0.8, "#7a8290"], [1, "#cdd2da"]]} />
      </linearGradient>
      <pattern id="je-perlage" width="9" height="9" patternUnits="userSpaceOnUse">
        <rect width="9" height="9" fill="#cfc6b0" />
        <circle cx="4.5" cy="4.5" r="4.4" fill="none" stroke="#e8e0cc" strokeWidth="1.2" />
        <circle cx="4.5" cy="4.5" r="2.2" fill="none" stroke="#b8ae96" strokeWidth="0.6" />
      </pattern>
      <radialGradient id="je-ruby" cx="35%" cy="35%" r="70%">
        <Stops s={[[0, "#ff9aa8"], [0.5, "#d0102a"], [1, "#6a0010"]]} />
      </radialGradient>
      <radialGradient id="je-dial" cx="50%" cy="40%" r="70%">
        <Stops s={[[0, "#ffffff"], [1, "#d8dce4"]]} />
      </radialGradient>
      <symbol id="je-case" viewBox="0 0 220 307">
        {/* Platine perlee et boitier */}
        <path d={`M0 0 H220 V307 H0 Z ${rrect(14, 14, 192, 170, 11)}`} fillRule="evenodd" fill="#1a1d24" />
        <path d={rrect(8, 192, 204, 100, 10)} fill="url(#je-perlage)" />
        <path d={rrect(8, 192, 204, 100, 10)} fill="none" stroke="url(#je-steel)" strokeWidth="3" />
        {/* Lunette de l'image */}
        <path d={rrect(10, 10, 200, 178, 14)} fill="none" stroke="url(#je-steel)" strokeWidth="6" />
        <path d={rrect(14, 14, 192, 170, 11)} fill="none" stroke="#3a3e48" strokeWidth="0.8" />
        {/* Minuterie autour du verre */}
        {Array.from({ length: 60 }, (_, i) => {
          const t = i / 60;
          const per = 2 * (192 + 170);
          let p = t * per;
          let x = 14, y = 14;
          if (p < 192) x = 14 + p;
          else if ((p -= 192) < 170) (x = 206), (y = 14 + p);
          else if ((p -= 170) < 192) (x = 206 - p), (y = 184);
          else (p -= 192), (y = 184 - p);
          return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.1 : 0.5} fill="#2a2e38" />;
        })}
        {/* Couronne */}
        <rect x="211" y="88" width="9" height="22" rx="2" fill="url(#je-steel)" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M211 ${90 + i * 3.4} H220`} stroke="#6a7280" strokeWidth="0.5" />
        ))}
        {/* Pont grave */}
        <path d="M14 260 H206 L198 288 H22 Z" fill="url(#je-steel)" stroke="#5a6270" strokeWidth="0.6" />
        <path d="M22 264 H198 M26 284 H194" stroke="#ffffff" strokeWidth="0.4" opacity="0.7" />
        {[[22, 274], [198, 274]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.4" fill="url(#je-steel)" stroke="#3a3e48" strokeWidth="0.5" />
            <path d={`M${x - 2.4} ${y} H${x + 2.4}`} stroke="#2a3a8a" strokeWidth="0.9" />
          </g>
        ))}
        {/* Compteur du jour */}
        <circle cx={SUB.x} cy={SUB.y} r={SUB.r + 2.5} fill="url(#je-steel)" />
        <circle cx={SUB.x} cy={SUB.y} r={SUB.r} fill="url(#je-dial)" />
        {Array.from({ length: 7 }, (_, i) => {
          const a = ((-135 + i * 45) * Math.PI) / 180 - Math.PI / 2;
          return <circle key={i} cx={SUB.x + 14 * Math.cos(a)} cy={SUB.y + 14 * Math.sin(a)} r="1" fill="#1a2a6a" />;
        })}
      </symbol>
    </>
  );
}

export function Horlogerie({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-je">
      <Win x={14} y={14} w={192} h={170} r={11}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="je-glass" />
      </Win>
      <Layer>
        <use href="#je-case" />
      </Layer>
      <Layer className="je-live">
        <path className="je-gear g1" d={gear(58, 226, 24, 18, 3.2)} fill="url(#je-steel)" stroke="#5a6270" strokeWidth="0.5" />
        <circle cx="58" cy="226" r="16" fill="#cfc6b0" />
        <circle cx="58" cy="226" r="16" fill="none" stroke="#9aa2b0" strokeWidth="0.6" />
        {[0, 60, 120].map((a) => (
          <path key={a} d="M58 210 V242" stroke="#a8b0bc" strokeWidth="2.6" transform={`rotate(${a} 58 226)`} className="je-gear g1" />
        ))}
        <path className="je-gear g2" d={gear(98, 214, 12, 12, 2.4)} fill="#e0b860" stroke="#8a6a20" strokeWidth="0.4" />
        <path className="je-gear g3" d={gear(118, 244, 15, 14, 2.6)} fill="url(#je-steel)" stroke="#5a6270" strokeWidth="0.4" />
        {/* Balancier */}
        <g className="je-balance">
          <circle cx="146" cy="226" r="16" fill="none" stroke="#e0b860" strokeWidth="2.4" />
          <path d="M130 226 H162 M146 210 V242" stroke="#e0b860" strokeWidth="1.4" />
          <circle cx="130" cy="226" r="1.6" fill="#e0b860" />
          <circle cx="162" cy="226" r="1.6" fill="#e0b860" />
        </g>
        <path d="M146 226 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" fill="none" stroke="#2a3a8a" strokeWidth="0.5" />
        {RUBIES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.3" fill="url(#je-ruby)" stroke="#e8e0cc" strokeWidth="0.6" />
        ))}
        {/* Aiguille du jour */}
        <path
          d={`M${SUB.x} ${SUB.y + 3} L${SUB.x} ${SUB.y - 14}`}
          stroke="#2a3a8a"
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ transform: `rotate(${-135 + (d - 1) * 45}deg)`, transformOrigin: `${SUB.x}px ${SUB.y}px` } as CSSProperties}
        />
        <circle cx={SUB.x} cy={SUB.y} r="1.8" fill="#2a3a8a" />
      </Layer>
      <div className="je-day">{d}</div>
      <div className="je-name fr-line" style={{ fontSize: fit(card.name, 1.2, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="je-anime fr-line">{card.anime || "—"}</div>
      <div className="je-rank">Calibre {rankTxt(card.rank)}</div>
    </div>
  );
}
