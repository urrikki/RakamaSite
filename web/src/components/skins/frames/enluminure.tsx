import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./enluminure.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Enluminure » (id journal) : une page de manuscrit medieval.
// Velin, bordure de rinceaux bleus et rouges, entrelacs, lettrine a la
// feuille d'or (initiale du nom), points d'or, rubrique du titre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(30, 44, 160, 178, 2);

/** Rinceau : tige ondulee le long d'un cote avec feuilles alternees */
function vine(x0: number, y0: number, x1: number, y1: number, n: number): string {
  let d = `M${x0} ${y0}`;
  for (let i = 1; i <= n; i++) {
    const t0 = (i - 1) / n;
    const t1 = i / n;
    const mx = x0 + (x1 - x0) * ((t0 + t1) / 2);
    const my = y0 + (y1 - y0) * ((t0 + t1) / 2);
    const nx = (y1 - y0) === 0 ? 0 : (i % 2 ? 7 : -7);
    const ny = (x1 - x0) === 0 ? 0 : (i % 2 ? 7 : -7);
    d += ` Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${(x0 + (x1 - x0) * t1).toFixed(1)} ${(y0 + (y1 - y0) * t1).toFixed(1)}`;
  }
  return d;
}

const LEAVES = (() => {
  const out: { x: number; y: number; r: number; c: string }[] = [];
  for (let i = 0; i < 10; i++) {
    out.push({ x: 15, y: 50 + i * 18, r: i % 2 ? 40 : -40, c: i % 2 ? "url(#el-blue)" : "url(#el-red)" });
    out.push({ x: 205, y: 50 + i * 18, r: i % 2 ? 140 : 220, c: i % 2 ? "url(#el-red)" : "url(#el-blue)" });
  }
  return out;
})();

export function EnluminureDefs(): ReactElement {
  return (
    <>
      <radialGradient id="el-vellum" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#fbf3dc"], [0.7, "#efe0bc"], [1, "#d8c090"]]} />
      </radialGradient>
      <Mat id="el-gold" s={[[0, "#7a5212"], [0.2, "#e0b04a"], [0.32, "#fff4c0"], [0.48, "#c8922c"], [0.66, "#f6dc8a"], [0.84, "#9c6a1a"], [1, "#e8c063"]]} />
      <linearGradient id="el-blue" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5a8ae0"], [0.6, "#1e4aa8"], [1, "#0e2460"]]} />
      </linearGradient>
      <linearGradient id="el-red" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e85a4a"], [0.6, "#a8201a"], [1, "#5a0e0a"]]} />
      </linearGradient>
      <clipPath id="el-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="el-page" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#el-vellum)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Barres de la bordure peinte et rinceaux */}
        <rect x="9" y="40" width="5" height="190" fill="url(#el-blue)" stroke="#0e2460" strokeWidth="0.5" />
        <rect x="206" y="40" width="5" height="190" fill="url(#el-red)" stroke="#5a0e0a" strokeWidth="0.5" />
        <path d={vine(18, 40, 18, 230, 10)} fill="none" stroke="#2e5a2a" strokeWidth="1" />
        <path d={vine(202, 40, 202, 230, 10)} fill="none" stroke="#2e5a2a" strokeWidth="1" />
        {LEAVES.map((l, i) => (
          <path key={i} d="M0 0 C3 -4 8 -4 10 0 C8 4 3 4 0 0 Z" transform={`translate(${l.x} ${l.y}) rotate(${l.r})`} fill={l.c} stroke="#2a1a0a" strokeWidth="0.35" />
        ))}
        {/* Points d'or (bezants) */}
        {Array.from({ length: 10 }, (_, i) => (
          <g key={`g${i}`}>
            <circle cx={11.5} cy={47 + i * 18} r="1.6" fill="url(#el-gold)" />
            <circle cx={208.5} cy={56 + i * 18} r="1.6" fill="url(#el-gold)" />
          </g>
        ))}
        {/* Bandeau d'entrelacs en haut */}
        <rect x="12" y="10" width="196" height="22" rx="2" fill="url(#el-blue)" stroke="#0e2460" strokeWidth="0.8" />
        <path d={Array.from({ length: 12 }, (_, i) => `M${18 + i * 16} 14 C${26 + i * 16} 14 ${26 + i * 16} 28 ${34 + i * 16} 28 M${18 + i * 16} 28 C${26 + i * 16} 28 ${26 + i * 16} 14 ${34 + i * 16} 14`).join(" ")} fill="none" stroke="url(#el-gold)" strokeWidth="1.6" />
        {/* Encadrement de l'image : or et filet rouge */}
        <InnerShadow d={WIN} clip="el-clip" />
        <path d={rrect(26, 40, 168, 186, 3)} fill="none" stroke="url(#el-gold)" strokeWidth="3" />
        <path d={rrect(26, 40, 168, 186, 3)} fill="none" stroke="#5a3a10" strokeWidth="0.6" />
        <path d={WIN} fill="none" stroke="#a8201a" strokeWidth="1" />
        {/* Case de la lettrine (feuille d'or) */}
        <rect x="14" y="236" width="40" height="40" rx="2" fill="url(#el-gold)" stroke="#5a3a10" strokeWidth="1" />
        <rect x="18" y="240" width="32" height="32" rx="1" fill="url(#el-blue)" stroke="#5a3a10" strokeWidth="0.6" />
        {/* Filigrane a la plume autour de la lettrine */}
        <path d="M20 244 C24 240 28 246 24 248 M48 244 C44 240 40 246 44 248 M20 268 C24 272 28 266 24 264 M48 268 C44 272 40 266 44 264" fill="none" stroke="#dfe8ff" strokeWidth="0.6" />
        {/* Coins de la bordure : quadrilobes or, bleu et rouge */}
        {[[11.5, 36], [208.5, 36], [11.5, 233], [208.5, 233]].map(([x, y], i) => (
          <g key={`q${i}`} transform={`translate(${x} ${y})`}>
            <path d="M0 -6 A3 3 0 0 1 0 0 A3 3 0 0 1 6 0 A3 3 0 0 1 0 0 A3 3 0 0 1 0 6 A3 3 0 0 1 0 0 A3 3 0 0 1 -6 0 A3 3 0 0 1 0 0 A3 3 0 0 1 0 -6 Z" fill="url(#el-gold)" stroke="#5a3a10" strokeWidth="0.5" transform="scale(1.3)" />
            <circle r="2.2" fill={i % 2 ? "url(#el-red)" : "url(#el-blue)"} />
          </g>
        ))}
        {/* Rinceau du bas de page */}
        <path d={vine(14, 298, 206, 298, 12)} fill="none" stroke="#2e5a2a" strokeWidth="0.9" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={`b${i}`} d="M0 0 C2.4 -3 6 -3 8 0 C6 3 2.4 3 0 0 Z" transform={`translate(${22 + i * 16} ${298 + (i % 2 ? -4 : 4)}) rotate(${i % 2 ? -30 : 30})`} fill={i % 2 ? "url(#el-red)" : "url(#el-blue)"} stroke="#2a1a0a" strokeWidth="0.3" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={`p${i}`} cx={30 + i * 32} cy="298" r="1.4" fill="url(#el-gold)" />
        ))}
        {/* Lignes reglees de la rubrique */}
        <path d="M60 254 H206 M60 268 H206 M60 282 H206" stroke="#c8a87a" strokeWidth="0.5" />
      </symbol>
    </>
  );
}

export function Enluminure({ card, day }: P) {
  const initial = (card.name.trim()[0] || "R").toUpperCase();
  const rest = card.name.trim().slice(1);
  return (
    <div className="sk sk-enlum" style={{ "--fr-mask": EL_MASK } as CSSProperties}>
      <Win x={30} y={44} w={160} h={178} r={2} className="el-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="el-frame">
        <use href="#el-page" />
      </Layer>
      <i className="el-gild" />
      <div className="el-initial">{initial}</div>
      <div className="el-name fr-line" style={{ fontSize: fit(rest || card.name, 1.25, 14) }}>
        {rest}
      </div>
      <div className="el-meta fr-line">
        {card.anime} · folio {day}
      </div>
      <div className="el-rank fr-line">{rankTxt(card.rank)}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const EL_MASK = frameMask(WIN);
