import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./steampunk.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Steampunk » (id blueprint) : un panneau de machine a vapeur.
// Plaques de cuivre rivetees, engrenages de laiton qui tournent, tuyaux
// et vannes, hublot boulonne, manometre dont l'aiguille tremble, vapeur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(26, 46, 168, 180, 14);

/** Roue dentee : n dents, rayon exterieur r, interieur ri */
export function gearPath(cx: number, cy: number, n: number, r: number, ri: number): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / n / 4;
    const a2 = a0 + ((Math.PI * 2) / n) * 0.5;
    const a3 = a0 + ((Math.PI * 2) / n) * 0.75;
    const p = (rr: number, a: number) => `${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
    d += `${i ? "L" : "M"}${p(ri, a0)} L${p(r, a1)} L${p(r, a2)} L${p(ri, a3)} `;
  }
  return d + "Z";
}

export function SteampunkDefs(): ReactElement {
  return (
    <>
      <Mat id="sp-copper" s={[[0, "#3a1a0a"], [0.18, "#8a4a24"], [0.3, "#e8a070"], [0.46, "#6a3418"], [0.64, "#b06a3a"], [0.82, "#3e1e0c"], [1, "#9a5a30"]]} />
      <Mat id="sp-brass" s={[[0, "#5a3a10"], [0.18, "#c9963a"], [0.3, "#fbe3a0"], [0.45, "#a8762a"], [0.62, "#e6c070"], [0.8, "#7a5418"], [1, "#d8b060"]]} />
      <linearGradient id="sp-pipe" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a2a12"], [0.35, "#e8a070"], [0.6, "#9a5a30"], [1, "#3a1a0a"]]} />
      </linearGradient>
      <radialGradient id="sp-dial" cx="45%" cy="40%" r="70%">
        <Stops s={[[0, "#fffaf0"], [0.8, "#efe2c4"], [1, "#b8a070"]]} />
      </radialGradient>
      <clipPath id="sp-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="sp-panel" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#sp-copper)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Joints des plaques et rivets */}
        <path d="M0 40 H220 M0 232 H220 M18 40 V232 M202 40 V232" stroke="#1e0c04" strokeWidth="1.4" />
        <path d="M0 41 H220 M0 233 H220" stroke="#f0b088" strokeWidth="0.5" opacity="0.5" />
        {[[6, 6], [214, 6], [6, 34], [214, 34], [6, 238], [214, 238], [6, 300], [214, 300], [110, 6], [60, 300], [160, 300]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="2.4" fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="0.5" />
            <circle cx={x - 0.7} cy={y - 0.7} r="0.7" fill="#fff6d0" />
          </g>
        ))}
        {/* Tuyaux lateraux et vannes */}
        {[9, 211].map((x, i) => (
          <g key={`t${i}`}>
            <rect x={x - 4} y="46" width="8" height="180" fill="url(#sp-pipe)" />
            {[70, 150].map((y) => (
              <g key={y}>
                <rect x={x - 6} y={y} width="12" height="7" rx="1.4" fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="0.6" />
                <circle cx={x} cy={y + 3.5} r="5" fill="none" stroke="#b01a1a" strokeWidth="1.6" />
              </g>
            ))}
          </g>
        ))}
        {/* Hublot boulonne */}
        <InnerShadow d={WIN} clip="sp-clip" />
        <path d={rrect(20, 40, 180, 192, 18)} fill="none" stroke="url(#sp-brass)" strokeWidth="7" />
        <path d={rrect(20, 40, 180, 192, 18)} fill="none" stroke="#2a1806" strokeWidth="0.8" />
        {Array.from({ length: 16 }, (_, i) => {
          const pts = [[38, 43], [80, 43], [110, 43], [140, 43], [182, 43], [197, 80], [197, 136], [197, 190], [182, 229], [140, 229], [110, 229], [80, 229], [38, 229], [23, 190], [23, 136], [23, 80]];
          const [x, y] = pts[i];
          return <circle key={`b${i}`} cx={x} cy={y} r="1.6" fill="#2a1806" />;
        })}
        {/* Plaque du nom et cadran du manometre */}
        <path d={rrect(56, 244, 150, 28, 3)} fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="1" />
        <path d={rrect(59, 247, 144, 22, 2)} fill="none" stroke="#2a1806" strokeWidth="0.6" opacity="0.7" />
        <circle cx="32" cy="268" r="22" fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="1" />
        <circle cx="32" cy="268" r="17.6" fill="url(#sp-dial)" stroke="#2a1806" strokeWidth="0.8" />
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
          return <line key={`g${i}`} x1={32 + Math.cos(a) * 14} y1={268 + Math.sin(a) * 14} x2={32 + Math.cos(a) * (i % 5 ? 16 : 17.2)} y2={268 + Math.sin(a) * (i % 5 ? 16 : 17.2)} stroke="#2a1806" strokeWidth={i % 5 ? 0.6 : 1.1} />;
        })}
        <path d="M40 278 A12 12 0 0 1 44 266" fill="none" stroke="#c81a1a" strokeWidth="2" />
      </symbol>
    </>
  );
}

export function Steampunk({ card, day }: P) {
  return (
    <div className="sk sk-steampunk" style={{ "--fr-mask": SP_MASK } as CSSProperties}>
      <Win x={26} y={46} w={168} h={180} r={14} className="sp-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="sp-frame">
        <use href="#sp-panel" />
      </Layer>
      <Layer className="sp-live">
        <g className="sp-gear a">
          <path d={gearPath(30, 22, 14, 21, 17)} fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="0.8" />
          <circle cx="30" cy="22" r="10" fill="url(#sp-copper)" stroke="#2a1806" strokeWidth="0.8" />
          <circle cx="30" cy="22" r="3" fill="#2a1806" />
        </g>
        <g className="sp-gear b">
          <path d={gearPath(64, 18, 10, 14, 11)} fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="0.8" />
          <circle cx="64" cy="18" r="5" fill="#2a1806" />
        </g>
        <g className="sp-gear c">
          <path d={gearPath(190, 22, 14, 21, 17)} fill="url(#sp-brass)" stroke="#2a1806" strokeWidth="0.8" />
          <circle cx="190" cy="22" r="10" fill="url(#sp-copper)" stroke="#2a1806" strokeWidth="0.8" />
          <circle cx="190" cy="22" r="3" fill="#2a1806" />
        </g>
        <line className="sp-needle" x1="32" y1="268" x2="32" y2="254" stroke="#1a0a04" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="32" cy="268" r="2" fill="#1a0a04" />
      </Layer>
      <i className="sp-steam l" />
      <i className="sp-steam r" />
      <div className="sp-rank fr-line">{rankTxt(card.rank)}</div>
      <div className="sp-name fr-line" style={{ fontSize: fit(card.name, 1.2, 14) }}>
        {card.name}
      </div>
      <div className="sp-meta fr-line">
        {card.anime} · {day} bar{day > 1 ? "s" : ""}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const SP_MASK = frameMask(WIN);
