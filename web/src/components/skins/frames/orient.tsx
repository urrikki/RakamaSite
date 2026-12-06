import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./orient.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Orient-Express » (id annees-folles) : la fenetre d'une
// voiture-lits Art deco. Marqueterie de bois precieux en eventails,
// fenetre a coins arrondis cerclee de laiton, rideaux noues, applique
// tulipe, plaque de la Compagnie.
// Animation : les ombres des poteaux defilent, l'applique s'allume.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(36, 54, 148, 164, 20);

/** Eventail Art deco (centre en bas) */
function Fan({ x, y, r, flip }: { x: number; y: number; r: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${flip ? -1 : 1})`}>
      {Array.from({ length: 7 }, (_, i) => {
        const a0 = Math.PI + (i / 7) * Math.PI;
        const a1 = Math.PI + ((i + 1) / 7) * Math.PI;
        return <path key={i} d={`M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`} fill={i % 2 ? "url(#oe-burl)" : "url(#oe-maple)"} stroke="#e8c063" strokeWidth="0.4" />;
      })}
    </g>
  );
}

export function OrientDefs(): ReactElement {
  return (
    <>
      <Mat id="oe-mahog" s={[[0, "#2a0e06"], [0.2, "#5a2010"], [0.36, "#7a3418"], [0.52, "#4a180a"], [0.7, "#6a2a12"], [0.88, "#2a0e06"], [1, "#5a2010"]]} />
      <Mat id="oe-maple" s={[[0, "#b88a4a"], [0.3, "#e8c48a"], [0.5, "#c89a5a"], [0.7, "#f0d49a"], [1, "#a8783a"]]} />
      <Mat id="oe-burl" s={[[0, "#3a1a0a"], [0.3, "#7a4a24"], [0.5, "#5a3014"], [0.7, "#8a5a2e"], [1, "#3a1a0a"]]} />
      <Mat id="oe-brass" s={[[0, "#5a3e0a"], [0.18, "#d8aa44"], [0.3, "#fff0b8"], [0.46, "#b8862a"], [0.64, "#f0cc6a"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <linearGradient id="oe-velvet" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a0a14"], [0.3, "#7a1a2a"], [0.5, "#5a0e1e"], [0.7, "#8a2232"], [1, "#3a0a14"]]} />
      </linearGradient>
      <radialGradient id="oe-lamp" cx="50%" cy="30%" r="70%">
        <Stops s={[[0, "#fff6d8"], [0.6, "#ffd890"], [1, "#c88a3a"]]} />
      </radialGradient>
      <clipPath id="oe-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="oe-car" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#oe-mahog)" />
        {/* Panneaux de marqueterie */}
        <rect x="8" y="8" width="204" height="36" rx="3" fill="url(#oe-burl)" stroke="url(#oe-brass)" strokeWidth="0.8" />
        <Fan x={110} y={44} r={30} />
        <Fan x={40} y={44} r={18} />
        <Fan x={180} y={44} r={18} />
        <path d="M8 26 H70 M150 26 H212" stroke="#e8c063" strokeWidth="0.5" />
        <rect x="8" y="232" width="204" height="68" rx="3" fill="url(#oe-burl)" stroke="url(#oe-brass)" strokeWidth="0.8" />
        <Fan x={24} y={300} r={16} />
        <Fan x={196} y={300} r={16} />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Fenetre cerclee de laiton */}
        <InnerShadow d={WIN} clip="oe-clip" />
        <path d={rrect(31, 49, 158, 174, 24)} fill="none" stroke="url(#oe-brass)" strokeWidth="5" />
        <path d={rrect(31, 49, 158, 174, 24)} fill="none" stroke="#3a2600" strokeWidth="0.5" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={[48, 172, 48, 172, 31, 189, 31, 189][i]} cy={[49, 49, 223, 223, 90, 90, 182, 182][i]} r="1.4" fill="#3a2600" />
        ))}
        <path d={WIN} fill="none" stroke="#2a0e06" strokeWidth="0.8" />
        {/* Rideaux de velours noues sur les cotes */}
        <path d="M8 50 C22 52 26 60 24 80 C22 100 18 120 22 140 C24 150 18 160 10 166 V50 Z" fill="url(#oe-velvet)" />
        <path d="M212 50 C198 52 194 60 196 80 C198 100 202 120 198 140 C196 150 202 160 210 166 V50 Z" fill="url(#oe-velvet)" />
        {[16, 204].map((x) => (
          <g key={x}>
            <path d={`M${x - 6} 142 Q${x} 136 ${x + 6} 142`} fill="none" stroke="url(#oe-brass)" strokeWidth="2" />
            <path d={`M${x} 142 V156`} stroke="url(#oe-brass)" strokeWidth="1.2" />
            <path d={`M${x - 3} 156 H${x + 3} L${x + 2} 164 H${x - 2} Z`} fill="url(#oe-brass)" />
          </g>
        ))}
        {/* Plaque de la Compagnie */}
        <path d={rrect(34, 242, 152, 46, 4)} fill="url(#oe-brass)" stroke="#3a2600" strokeWidth="0.8" />
        <path d={rrect(38, 246, 144, 38, 2)} fill="#1a0a06" stroke="#3a2600" strokeWidth="0.6" />
        <path d="M44 254 H70 M150 254 H176 M44 276 H70 M150 276 H176" stroke="#e8c063" strokeWidth="0.5" />
      </symbol>
    </>
  );
}

export function Orient({ card, day }: P) {
  return (
    <div className="sk sk-orient" style={{ "--fr-mask": OE_MASK } as CSSProperties}>
      <Win x={36} y={54} w={148} h={164} r={20} className="oe-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="oe-frame">
        <use href="#oe-car" />
      </Layer>
      {/* Ombres des poteaux telegraphiques qui balaient la boiserie */}
      <i className="oe-poles" />
      <Layer className="oe-live">
        <g className="oe-lampglow">
          <ellipse cx="110" cy="20" rx="22" ry="10" fill="#ffd890" opacity="0.35" />
        </g>
        <path d="M100 8 H120 L116 22 C114 26 106 26 104 22 Z" fill="url(#oe-lamp)" stroke="url(#oe-brass)" strokeWidth="1" />
        <rect x="106" y="4" width="8" height="4" rx="1" fill="url(#oe-brass)" />
      </Layer>
      <div className="oe-name fr-line" style={{ fontSize: fit(card.name, 1.1, 14) }}>
        {card.name}
      </div>
      <div className="oe-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · voiture {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const OE_MASK = frameMask(WIN);
