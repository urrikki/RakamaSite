import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./sablier.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Sablier » (id wanted) : un grand sablier de cabinet.
// Chapiteau et socle de noyer moulures, bagues de laiton, deux colonnes
// tournees, verre pince au centre. Sur la plaque, un petit sablier dont
// le sable s'ecoule puis qui se retourne.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Verre : cotes legerement pinces */
const WIN = "M36 48 H184 Q174 136 184 224 H36 Q46 136 36 48 Z";

/** Profil de colonne tournee (balustre), centre x, de y0 a y1 */
function baluster(cx: number, y0: number, y1: number): string {
  const h = y1 - y0;
  const p: [number, number][] = [
    [4, 0], [4, 0.04], [7, 0.06], [3, 0.1], [3, 0.16], [6, 0.22], [8, 0.34], [5, 0.44], [3, 0.5],
    [5, 0.56], [8, 0.66], [6, 0.78], [3, 0.84], [3, 0.9], [7, 0.94], [4, 0.96], [4, 1],
  ];
  const right = p.map(([w, t]) => `${(cx + w).toFixed(1)} ${(y0 + t * h).toFixed(1)}`);
  const left = p.reverse().map(([w, t]) => `${(cx - w).toFixed(1)} ${(y0 + t * h).toFixed(1)}`);
  return `M${right.join(" L")} L${left.join(" L")} Z`;
}

/** Moulure : pile de bandes de largeur variable */
function Molding({ y, flip }: { y: number; flip?: boolean }) {
  const bands: [number, number, string][] = [
    [6, 8, "url(#sb-wood)"], [10, 4, "url(#sb-brass)"], [14, 10, "url(#sb-wood)"], [8, 4, "url(#sb-brass)"],
  ];
  let yy = y;
  const seq = flip ? [...bands].reverse() : bands;
  return (
    <g>
      {seq.map(([inset, h, fill], i) => {
        const r = <rect key={i} x={inset} y={yy} width={220 - inset * 2} height={h} rx="1.5" fill={fill} stroke="#2a1606" strokeWidth="0.5" />;
        yy += h;
        return r;
      })}
    </g>
  );
}

export function SablierDefs(): ReactElement {
  return (
    <>
      <Mat id="sb-wood" s={[[0, "#2a1406"], [0.2, "#6a3a1a"], [0.34, "#9a5a2a"], [0.5, "#5a2e12"], [0.7, "#8a4e22"], [0.88, "#3a1c08"], [1, "#6a3a1a"]]} />
      <Mat id="sb-brass" s={[[0, "#6a4a10"], [0.18, "#d8b04a"], [0.3, "#fff0b0"], [0.46, "#b88a2a"], [0.64, "#f0d070"], [0.82, "#8a6418"], [1, "#d8b04a"]]} />
      <linearGradient id="sb-sand" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f6dc9a"], [1, "#c8964a"]]} />
      </linearGradient>
      <clipPath id="sb-clip">
        <path d={WIN} />
      </clipPath>
      <clipPath id="sb-mini-top">
        <path d="M22 256 H44 L33 271 Z" />
      </clipPath>
      <clipPath id="sb-mini-bot">
        <path d="M33 271 L44 286 H22 Z" />
      </clipPath>
      <symbol id="sb-cabinet" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#1c0e04" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Colonnes tournees */}
        <path d={baluster(19, 44, 228)} fill="url(#sb-wood)" stroke="#2a1606" strokeWidth="0.6" />
        <path d={baluster(201, 44, 228)} fill="url(#sb-wood)" stroke="#2a1606" strokeWidth="0.6" />
        {[106, 166].map((y) => (
          <g key={y}>
            <rect x="13" y={y} width="12" height="3" fill="url(#sb-brass)" />
            <rect x="195" y={y} width="12" height="3" fill="url(#sb-brass)" />
          </g>
        ))}
        {/* Chapiteau et socle */}
        <Molding y={14} />
        <Molding y={226} flip />
        {/* Verre : ombre, bord et reflet */}
        <InnerShadow d={WIN} clip="sb-clip" />
        <path d={WIN} fill="none" stroke="#e8d8b0" strokeWidth="1" opacity="0.6" />
        <path d="M44 56 Q52 136 44 214" fill="none" stroke="#fff" strokeWidth="2.4" opacity="0.35" strokeLinecap="round" />
        <path d="M176 70 Q170 136 176 200" fill="none" stroke="#fff" strokeWidth="1" opacity="0.25" strokeLinecap="round" />
        {/* Plaque du bas et petit sablier */}
        <path d={rrect(10, 254, 200, 46, 4)} fill="url(#sb-wood)" stroke="#2a1606" strokeWidth="0.8" />
        <path d={rrect(14, 257, 192, 40, 3)} fill="#160a02" stroke="url(#sb-brass)" strokeWidth="1" />
        <rect x="19" y="253" width="28" height="3" rx="1" fill="url(#sb-brass)" />
        <rect x="19" y="286" width="28" height="3" rx="1" fill="url(#sb-brass)" />
      </symbol>
    </>
  );
}

export function Sablier({ card, day }: P) {
  return (
    <div className="sk sk-sablier" style={{ "--fr-mask": SB_MASK } as CSSProperties}>
      <Win x={36} y={48} w={148} h={176} className="sb-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="sb-frame">
        <use href="#sb-cabinet" />
      </Layer>
      <Layer className="sb-live">
        <g className="sb-mini">
          <path d="M22 256 H44 L33 271 L44 286 H22 L33 271 Z" fill="rgba(220,240,255,0.18)" stroke="#e8d8b0" strokeWidth="0.6" />
          <g clipPath="url(#sb-mini-top)">
            <rect className="sb-top" x="20" y="259" width="26" height="14" fill="url(#sb-sand)" />
          </g>
          <g clipPath="url(#sb-mini-bot)">
            <rect className="sb-bot" x="20" y="272" width="26" height="15" fill="url(#sb-sand)" />
          </g>
          <line className="sb-stream" x1="33" y1="271" x2="33" y2="285" stroke="#f6dc9a" strokeWidth="0.8" />
        </g>
      </Layer>
      <div className="sb-name fr-line" style={{ fontSize: fit(card.name, 1.15, 14) }}>
        {card.name}
      </div>
      <div className="sb-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · heure {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const SB_MASK = frameMask(WIN);
