import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./nacre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Nacre et corail » (id hublot) : un coffret des grands fonds.
// Cadre de nacre irisee, rang de perles, coquille Saint-Jacques en
// cimier, branches de corail qui poussent depuis le bas, plaque de nacre.
// Animation : le corail pousse, puis reflets d'eau et bulles.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(28, 46, 164, 180, 16);

/** Perles autour de la fenetre (on saute la zone de la coquille) */
const PEARLS = (() => {
  const out: [number, number][] = [];
  for (let x = 36; x <= 184; x += 8) if (x < 84 || x > 136) out.push([x, 41]);
  for (let x = 36; x <= 184; x += 8) out.push([x, 231]);
  for (let y = 54; y <= 218; y += 8) {
    out.push([23, y]);
    out.push([197, y]);
  }
  return out;
})();

/** Corail : branches recursives, epaisseur qui diminue */
function coral(seed: number, x0: number, dir: number): { d: string; w: number }[] {
  const r = rng(seed);
  const out: { d: string; w: number }[] = [];
  const grow = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    const x1 = x + Math.cos(a) * len;
    const y1 = y + Math.sin(a) * len;
    const cx = x + Math.cos(a + (r() - 0.5) * 0.8) * len * 0.6;
    const cy = y + Math.sin(a + (r() - 0.5) * 0.8) * len * 0.6;
    out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`, w });
    if (depth <= 0) return;
    grow(x1, y1, a - 0.45 - r() * 0.3, len * 0.74, w * 0.68, depth - 1);
    grow(x1, y1, a + 0.35 + r() * 0.3, len * 0.7, w * 0.68, depth - 1);
  };
  grow(x0, 307, -Math.PI / 2 + dir * 0.22, 40, 6, 4);
  return out;
}
const CORAL = [...coral(7, 10, 0.4), ...coral(11, 210, -0.4)];

export function NacreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="nc-sea" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#0e5a72"], [0.5, "#08324e"], [1, "#04162a"]]} />
      </linearGradient>
      <Mat id="nc-nacre" s={[[0, "#f6e6ee"], [0.16, "#d8cdf2"], [0.3, "#fff8f0"], [0.46, "#bfe4ee"], [0.62, "#f2d6e6"], [0.8, "#fffaf2"], [1, "#cdbfe6"]]} />
      <radialGradient id="nc-pearl" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.5, "#f2ece6"], [0.85, "#c8bcc8"], [1, "#8a7e8e"]]} />
      </radialGradient>
      <linearGradient id="nc-coral" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#8a1a1a"], [0.5, "#e8503a"], [1, "#ff9a7a"]]} />
      </linearGradient>
      <clipPath id="nc-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="nc-case" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#nc-sea)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.14" />
        {/* Cadre de nacre : bandeau large, filet sombre, chanfrein clair */}
        <path d={`${rrect(17, 35, 186, 202, 22)} ${WIN}`} fillRule="evenodd" fill="url(#nc-nacre)" />
        <path d={rrect(17, 35, 186, 202, 22)} fill="none" stroke="#5a4a6a" strokeWidth="0.8" />
        <path d={rrect(19.5, 37.5, 181, 197, 20)} fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.7" />
        <InnerShadow d={WIN} clip="nc-clip" />
        <path d={WIN} fill="none" stroke="#6a5a7a" strokeWidth="1.2" />
        {PEARLS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill="url(#nc-pearl)" stroke="#7a6e7e" strokeWidth="0.3" />
        ))}
        {/* Coquille Saint-Jacques en cimier */}
        <g transform="translate(110 46)">
          <path d="M-30 -2 A30 30 0 0 1 30 -2 L4 4 H-4 Z" fill="url(#nc-nacre)" stroke="#6a5a7a" strokeWidth="0.8" />
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI + 0.18 + (i / 8) * (Math.PI - 0.36);
            return <path key={i} d={`M0 3 L${(29 * Math.cos(a)).toFixed(1)} ${(29 * Math.sin(a) - 1).toFixed(1)}`} stroke="#a890b0" strokeWidth="0.8" />;
          })}
          <path d="M-9 3 L-14 9 H14 L9 3 Z" fill="url(#nc-nacre)" stroke="#6a5a7a" strokeWidth="0.6" />
        </g>
        {/* Plaque de nacre du titre */}
        <path d={rrect(30, 244, 160, 52, 12)} fill="url(#nc-nacre)" stroke="#5a4a6a" strokeWidth="0.8" />
        <path d={rrect(34, 248, 152, 44, 9)} fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.8" />
      </symbol>
    </>
  );
}

export function Nacre({ card, day }: P) {
  return (
    <div className="sk sk-nacre" style={{ "--fr-mask": NC_MASK } as CSSProperties}>
      <Win x={28} y={46} w={164} h={180} r={16} className="nc-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="nc-frame">
        <use href="#nc-case" />
      </Layer>
      <i className="nc-caustic" />
      <Layer className="nc-live">
        {CORAL.map((c, i) => (
          <path key={i} className="nc-coral" style={{ "--i": i % 15 } as CSSProperties} d={c.d} pathLength={1} fill="none" stroke="url(#nc-coral)" strokeWidth={c.w} strokeLinecap="round" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} className="nc-bubble" style={{ "--i": i } as CSSProperties} cx={i % 2 ? 206 : 12} cy={236} r={1.2 + (i % 3) * 0.5} fill="none" stroke="#dff6ff" strokeWidth="0.6" />
        ))}
      </Layer>
      <div className="nc-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15) }}>
        {card.name}
      </div>
      <div className="nc-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · brasse {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const NC_MASK = frameMask(WIN);
