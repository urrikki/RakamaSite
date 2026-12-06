import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, fit, frameMask, rankTxt } from "./kit";
import "./miroir.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir rococo » (id photomaton) : un miroir de boudoir Louis XV.
// Boiserie bleu poudre, cadre d'or a rocailles et volutes en C et en S,
// coquille ajouree en cimier, feuilles d'acanthe, deux appliques a bougie.
// Animation : un reflet traverse la glace, les flammes vacillent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Glace : ovale chantourne */
const WIN = "M110 40 C140 40 150 50 166 52 C184 56 190 80 190 110 C190 160 186 196 172 212 C160 224 140 226 110 226 C80 226 60 224 48 212 C34 196 30 160 30 110 C30 80 36 56 54 52 C70 50 80 40 110 40 Z";

/** Volute en C (rocaille) */
function C({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 C-10 -2 -14 -14 -4 -18 C4 -21 8 -12 2 -10 C-2 -9 -2 -14 0 -14" fill="none" stroke="#5a3a08" strokeWidth="4" strokeLinecap="round" />
      <path d="M0 0 C-10 -2 -14 -14 -4 -18 C4 -21 8 -12 2 -10 C-2 -9 -2 -14 0 -14" fill="none" stroke="url(#mr-gold)" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

/** Feuille d'acanthe */
function Leaf({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <path
      d="M0 0 C4 -6 12 -8 18 -4 C14 -4 12 -2 14 0 C10 -1 8 1 10 3 C6 2 3 3 0 0 Z"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      fill="url(#mr-gold)"
      stroke="#5a3a08"
      strokeWidth="0.5"
    />
  );
}

export function MiroirDefs(): ReactElement {
  return (
    <>
      <linearGradient id="mr-panel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#cfe0ea"], [0.5, "#b8d0de"], [1, "#9ab8ca"]]} />
      </linearGradient>
      <Mat id="mr-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <clipPath id="mr-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="mr-mirror" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#mr-panel)" />
        {/* Moulures de la boiserie */}
        <rect x="6" y="6" width="208" height="295" rx="10" fill="none" stroke="#fff" strokeWidth="1" opacity="0.7" />
        <rect x="9" y="9" width="202" height="289" rx="8" fill="none" stroke="#7a9aae" strokeWidth="0.6" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.1" />
        {/* Cadre d'or : jonc large + filet */}
        <InnerShadow d={WIN} clip="mr-clip" />
        <path d={WIN} fill="none" stroke="#5a3a08" strokeWidth="9" />
        <path d={WIN} fill="none" stroke="url(#mr-gold)" strokeWidth="7" />
        <path d={WIN} fill="none" stroke="#fff3c0" strokeWidth="0.8" opacity="0.8" />
        {/* Rocailles et acanthes autour */}
        <C x={40} y={60} r={-20} />
        <C x={180} y={60} r={20} s={-1} />
        <C x={28} y={150} r={-80} s={0.9} />
        <C x={192} y={150} r={80} s={-0.9} />
        <C x={50} y={220} r={-150} />
        <C x={170} y={220} r={150} s={-1} />
        <Leaf x={22} y={100} r={-70} />
        <Leaf x={198} y={100} r={-110} s={1} />
        <Leaf x={36} y={196} r={60} s={0.9} />
        <Leaf x={184} y={196} r={120} s={0.9} />
        {/* Coquille ajouree en cimier */}
        <g transform="translate(110 38)">
          <path d="M-26 4 C-26 -16 -12 -28 0 -28 C12 -28 26 -16 26 4 C16 0 8 6 0 4 C-8 6 -16 0 -26 4 Z" fill="url(#mr-gold)" stroke="#5a3a08" strokeWidth="0.8" />
          {[-18, -9, 0, 9, 18].map((x) => (
            <path key={x} d={`M0 2 Q${x * 0.6} -12 ${x} -22`} fill="none" stroke="#5a3a08" strokeWidth="0.7" />
          ))}
          <Leaf x={-24} y={4} r={160} s={0.8} />
          <Leaf x={24} y={4} r={20} s={0.8} />
        </g>
        {/* Cartouche du bas, chantourne */}
        <path d="M40 244 C60 238 90 246 110 240 C130 246 160 238 180 244 C190 260 190 280 180 294 C160 288 130 296 110 290 C90 296 60 288 40 294 C30 280 30 260 40 244 Z" fill="#f6efe2" stroke="url(#mr-gold)" strokeWidth="3" />
        <path d="M40 244 C60 238 90 246 110 240 C130 246 160 238 180 244 C190 260 190 280 180 294 C160 288 130 296 110 290 C90 296 60 288 40 294 C30 280 30 260 40 244 Z" fill="none" stroke="#5a3a08" strokeWidth="0.6" />
        {/* Appliques : bras d'or et bobeches */}
        {[14, 206].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 268 C${x + (i ? -8 : 8)} 262 ${x + (i ? -4 : 4)} 252 ${x} 250`} fill="none" stroke="url(#mr-gold)" strokeWidth="2" />
            <rect x={x - 4} y="246" width="8" height="3" rx="1" fill="url(#mr-gold)" />
            <rect x={x - 2} y="232" width="4" height="14" fill="#fffaf0" stroke="#c8bca0" strokeWidth="0.4" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Miroir({ card, day }: P) {
  return (
    <div className="sk sk-miroir" style={{ "--fr-mask": MR_MASK } as CSSProperties}>
      <div className="fr-win mr-win" style={{ left: "13.6%", top: "13%", width: "72.8%", height: "60.6%" }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <i className="mr-glint" />
      </div>
      <Layer className="mr-frame">
        <use href="#mr-mirror" />
      </Layer>
      <Layer className="mr-live">
        {[14, 206].map((x, i) => (
          <g key={x} className="mr-flame" style={{ "--i": i } as CSSProperties}>
            <path d={`M${x} 232 C${x - 3} 228 ${x - 2} 224 ${x} 219 C${x + 2} 224 ${x + 3} 228 ${x} 232 Z`} fill="#ffb03a" />
            <path d={`M${x} 231 C${x - 1.4} 229 ${x - 1} 226 ${x} 223 C${x + 1} 226 ${x + 1.4} 229 ${x} 231 Z`} fill="#fff6c8" />
          </g>
        ))}
      </Layer>
      <div className="mr-name fr-line" style={{ fontSize: fit(card.name, 1.2, 13) }}>
        {card.name}
      </div>
      <div className="mr-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · reflet {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const MR_MASK = frameMask(WIN);
