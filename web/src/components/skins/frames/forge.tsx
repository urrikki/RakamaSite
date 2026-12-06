import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./forge.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Forge » (id graffiti) : une porte de fer forge sortie du feu.
// Fer noir martele, pentures a volutes, gros clous, enclume en bas,
// metal encore rouge sur les bords, plaque chauffee au blanc.
// Animation : le fer rougit puis pulse, les etincelles jaillissent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(32, 40, 156, 184, 3);

/** Martelage : petites facettes irregulieres */
const HAMMER = (() => {
  const r = rng(5);
  const out: [number, number, number][] = [];
  while (out.length < 90) {
    const x = r() * 220;
    const y = r() * 307;
    if (x > 28 && x < 192 && y > 36 && y < 228) continue;
    out.push([x, y, 1.6 + r() * 2.4]);
  }
  return out;
})();

const SPARKS = (() => {
  const r = rng(13);
  return Array.from({ length: 16 }, () => ({ a: -150 + r() * 120, d: 30 + r() * 50, t: r() * 1.6 }));
})();

/** Penture : barre a volutes depuis un coin */
function Hinge({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
      <path d="M4 22 H64 C76 22 80 30 72 34 C66 37 62 30 66 28 M64 22 C74 14 70 6 62 8" fill="none" stroke="#0a0a0c" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 22 H64 C76 22 80 30 72 34 C66 37 62 30 66 28 M64 22 C74 14 70 6 62 8" fill="none" stroke="url(#fo-iron)" strokeWidth="3.4" strokeLinecap="round" />
      {[12, 30, 48].map((x) => (
        <circle key={x} cx={x} cy="22" r="2.2" fill="url(#fo-nail)" stroke="#0a0a0c" strokeWidth="0.4" />
      ))}
    </g>
  );
}

export function ForgeDefs(): ReactElement {
  return (
    <>
      <radialGradient id="fo-heat" cx="50%" cy="100%" r="90%">
        <Stops s={[[0, "#5a1a04"], [0.35, "#2a0e06"], [0.7, "#141012"], [1, "#0c0a0c"]]} />
      </radialGradient>
      <Mat id="fo-iron" s={[[0, "#1a1a1e"], [0.2, "#5a5a62"], [0.36, "#8a8a94"], [0.52, "#3a3a42"], [0.7, "#6a6a72"], [0.88, "#222226"], [1, "#4a4a52"]]} />
      <radialGradient id="fo-nail" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#9a9aa4"], [0.6, "#3a3a42"], [1, "#0a0a0c"]]} />
      </radialGradient>
      <linearGradient id="fo-hot" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6c0"], [0.3, "#ffb03a"], [0.7, "#e8501a"], [1, "#8a1a04"]]} />
      </linearGradient>
      <clipPath id="fo-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="fo-door" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#fo-heat)" />
        {HAMMER.map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={i % 3 ? "#fff" : "#000"} opacity={i % 3 ? 0.05 : 0.3} />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Cadre de fer plat, rivete */}
        <path d={`${rrect(24, 32, 172, 200, 4)} ${WIN}`} fillRule="evenodd" fill="url(#fo-iron)" />
        <path d={rrect(24, 32, 172, 200, 4)} fill="none" stroke="#0a0a0c" strokeWidth="1" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <circle cx="28" cy={44 + i * 22} r="1.8" fill="url(#fo-nail)" />
            <circle cx="192" cy={44 + i * 22} r="1.8" fill="url(#fo-nail)" />
          </g>
        ))}
        <InnerShadow d={WIN} clip="fo-clip" />
        <path d={WIN} fill="none" stroke="#0a0a0c" strokeWidth="1.2" />
        <Hinge />
        <Hinge flip />
        {/* Enclume */}
        <path d="M26 258 H160 C176 258 194 252 204 246 C196 262 180 268 166 268 H150 L144 282 H158 L162 296 H58 L62 282 H76 L70 268 H40 C32 268 26 264 26 258 Z" fill="url(#fo-iron)" stroke="#0a0a0c" strokeWidth="1" />
        <path d="M30 259 H160 C174 259 190 254 200 248" fill="none" stroke="#c8c8d0" strokeWidth="0.6" opacity="0.6" />
      </symbol>
    </>
  );
}

export function Forge({ card, day }: P) {
  return (
    <div className="sk sk-forge" style={{ "--fr-mask": FO_MASK } as CSSProperties}>
      <Win x={32} y={40} w={156} h={184} r={3} className="fo-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="fo-frame">
        <use href="#fo-door" />
      </Layer>
      {/* Fer rougi : lueur sur le cadre, plus forte en bas */}
      <i className="fo-glow" />
      <Layer className="fo-live">
        {/* Lame chauffee posee sur l'enclume : la plaque du nom */}
        <path className="fo-bar" d="M40 236 H180 L188 245 L180 254 H40 Z" fill="url(#fo-hot)" stroke="#5a1a04" strokeWidth="0.6" />
        {SPARKS.map((s, i) => (
          <circle key={i} className="fo-spark" style={{ "--a": `${s.a}deg`, "--d": `${s.d}px`, "--t": `${s.t}s` } as CSSProperties} cx="110" cy="245" r="0.9" fill="#ffe08a" />
        ))}
      </Layer>
      <div className="fo-name fr-line" style={{ fontSize: fit(card.name, 1.1, 15) }}>
        {card.name}
      </div>
      <div className="fo-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · coulée {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const FO_MASK = frameMask(WIN);
