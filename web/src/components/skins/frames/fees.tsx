import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, fit, frameMask, rankTxt, rng } from "./kit";
import "./fees.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Bois des fees » (id origami) : une arche de branches vivantes.
// Sous-bois de nuit bleu-vert, branches tordues et moussues qui forment
// l'arche, lierre, champignons tachetes, rondelle de bois pour le nom.
// Animation : les lucioles flottent, les champignons luisent doucement.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Arche organique formee par les branches */
const WIN = "M38 226 C34 180 30 120 40 90 C50 56 78 40 110 40 C142 40 170 56 180 90 C190 120 186 180 182 226 Z";

const FLIES = (() => {
  const r = rng(31);
  return Array.from({ length: 14 }, () => ({ x: r() < 0.5 ? 6 + r() * 26 : 188 + r() * 26, y: 30 + r() * 220, dx: (r() - 0.5) * 24, dy: -10 - r() * 22, t: r() * 4 }));
})();

/** Feuille de lierre (pointe a droite) */
const IVY = "M0 0 C2 -4 6 -5 8 -2 L10 0 L8 2 C6 5 2 4 0 0 Z";
const IVY_AT = [[40, 100, -60], [30, 140, 200], [44, 176, -40], [178, 96, 240], [188, 136, -20], [176, 172, 220], [70, 44, 160], [150, 44, 20], [110, 34, 90]];

export function FeesDefs(): ReactElement {
  return (
    <>
      <radialGradient id="bf-night" cx="50%" cy="60%" r="80%">
        <Stops s={[[0, "#1a4a42"], [0.6, "#0a2a2a"], [1, "#041414"]]} />
      </radialGradient>
      <Mat id="bf-bark" s={[[0, "#2a1a0e"], [0.2, "#5a4028"], [0.36, "#7a5a3a"], [0.52, "#3e2a18"], [0.7, "#6a4c30"], [0.88, "#24160a"], [1, "#4a3420"]]} />
      <linearGradient id="bf-moss" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#8ac85a"], [1, "#2a5a1a"]]} />
      </linearGradient>
      <radialGradient id="bf-cap" cx="40%" cy="30%" r="70%">
        <Stops s={[[0, "#ff8a6a"], [0.6, "#c81a1a"], [1, "#6a0808"]]} />
      </radialGradient>
      <radialGradient id="bf-ring" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "#e8c890"], [0.2, "#c89a5a"], [0.22, "#a87a40"], [0.4, "#d8b07a"], [0.42, "#a87a40"], [0.6, "#d0a46a"], [0.62, "#a87a40"], [0.85, "#c8985a"], [0.9, "#5a3a1a"], [1, "#3a2410"]]} />
      </radialGradient>
      <clipPath id="bf-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="bf-arch" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#bf-night)" />
        {/* Troncs lointains */}
        {[8, 26, 196, 212].map((x, i) => (
          <rect key={x} x={x - 3} y="0" width={4 + (i % 2) * 3} height="240" fill="#0a2020" opacity="0.8" />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Branches de l'arche : trois brins tresses par cote */}
        <InnerShadow d={WIN} clip="bf-clip" />
        <path d={WIN} fill="none" stroke="url(#bf-bark)" strokeWidth="10" />
        <path d="M34 230 C26 170 24 110 36 82 C48 50 80 32 110 32 C140 32 172 50 184 82 C196 110 194 170 186 230" fill="none" stroke="url(#bf-bark)" strokeWidth="5" />
        <path d="M44 226 C40 180 36 130 46 100 C54 70 80 50 110 48" fill="none" stroke="#2a1a0e" strokeWidth="1.2" opacity="0.7" />
        <path d="M52 60 C40 48 30 50 20 40 M168 60 C180 48 190 50 200 40 M36 120 C24 116 16 120 8 112 M184 120 C196 116 204 120 212 112" fill="none" stroke="url(#bf-bark)" strokeWidth="3" strokeLinecap="round" />
        {/* Mousse */}
        <path d="M30 210 C34 200 42 204 40 214 Z M180 214 C178 202 188 200 190 210 Z M60 50 C66 42 76 44 74 52 Z M146 52 C146 44 156 42 160 50 Z" fill="url(#bf-moss)" />
        {IVY_AT.map(([x, y, r], i) => (
          <path key={i} d={IVY} transform={`translate(${x} ${y}) rotate(${r})`} fill="url(#bf-moss)" stroke="#1a3a0a" strokeWidth="0.3" />
        ))}
        {/* Sol moussu et champignons */}
        <path d="M0 236 C40 226 80 232 110 228 C140 224 180 232 220 226 V307 H0 Z" fill="#0e2a18" />
        {[[22, 252, 1.2], [38, 262, 0.8], [190, 256, 1.1], [204, 266, 0.7]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x="-2.6" y="0" width="5.2" height="12" rx="2" fill="#f2ead8" />
            <path d="M-11 1 C-10 -10 10 -10 11 1 Z" fill="url(#bf-cap)" />
            <circle cx="-5" cy="-3" r="1.4" fill="#fff" />
            <circle cx="3" cy="-5" r="1.2" fill="#fff" />
            <circle cx="6" cy="-1" r="1" fill="#fff" />
          </g>
        ))}
        {/* Rondelle de bois */}
        <ellipse cx="110" cy="268" rx="76" ry="30" fill="url(#bf-ring)" stroke="#2a1a0e" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function Fees({ card, day }: P) {
  return (
    <div className="sk sk-fees" style={{ "--fr-mask": BF_MASK } as CSSProperties}>
      <div className="fr-win bf-win" style={{ left: "13.6%", top: "13%", width: "72.8%", height: "60.6%" }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <Layer className="bf-frame">
        <use href="#bf-arch" />
      </Layer>
      <Layer className="bf-live">
        {[[22, 246], [190, 248]].map(([x, y], i) => (
          <ellipse key={i} className="bf-halo" style={{ "--i": i } as CSSProperties} cx={x} cy={y} rx="16" ry="8" fill="#ff9a6a" />
        ))}
        {FLIES.map((f, i) => (
          <circle key={i} className="bf-fly" style={{ "--dx": `${f.dx}px`, "--dy": `${f.dy}px`, "--t": `${f.t}s` } as CSSProperties} cx={f.x} cy={f.y} r="1.3" fill="#eaff8a" />
        ))}
      </Layer>
      <div className="bf-name fr-line" style={{ fontSize: fit(card.name, 1.15, 13) }}>
        {card.name}
      </div>
      <div className="bf-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · lune {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const BF_MASK = frameMask(WIN);
