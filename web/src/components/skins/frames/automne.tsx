import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Fete « Thanksgiving » : la foret d'automne et sa recolte.
// Couronne de feuilles d'erable, de chene et de bouleau autour de l'image,
// sous-bois dore, caisse de bois de la recolte avec citrouilles et pommes.
// Animation : des feuilles tombent en tournoyant, la couronne frissonne.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 44, 152, 182, 8);

const MAPLE = "M0 -10 L2 -5 L6 -7 L5 -2 L9 -1 L5 2 L6 5 L1 4 L1 9 H-1 L-1 4 L-6 5 L-5 2 L-9 -1 L-5 -2 L-6 -7 L-2 -5 Z";
const OAK = "M0 -10 C3 -8 1 -6 4 -5 C6 -3 3 -2 5 0 C7 2 3 3 4 5 C4 7 1 7 0 10 C-1 7 -4 7 -4 5 C-3 3 -7 2 -5 0 C-3 -2 -6 -3 -4 -5 C-1 -6 -3 -8 0 -10 Z";
const BIRCH = "M0 -9 C5 -5 6 1 4 5 C3 7 1 9 0 10 C-1 9 -3 7 -4 5 C-6 1 -5 -5 0 -9 Z";
const SHAPES = [MAPLE, OAK, BIRCH];
const COLORS = ["#c8401a", "#e08a1a", "#a8201a", "#d8b020", "#8a3a10"];

/** Couronne : feuilles serrees le long du pourtour de la fenetre */
const WREATH = (() => {
  const r = rng(4);
  const out: { x: number; y: number; r: number; s: number; k: number; c: number }[] = [];
  const push = (x: number, y: number) => out.push({ x: x + (r() - 0.5) * 6, y: y + (r() - 0.5) * 6, r: r() * 360, s: 0.8 + r() * 0.5, k: Math.floor(r() * 3), c: Math.floor(r() * 5) });
  for (let x = 30; x <= 190; x += 9) {
    push(x, 40);
    push(x, 230);
  }
  for (let y = 48; y <= 222; y += 9) {
    push(30, y);
    push(190, y);
  }
  return out;
})();

const FALL = (() => {
  const r = rng(17);
  return Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? 196 + r() * 18 : 6 + r() * 18, k: i % 3, c: i % 5, t: r() * 6, d: 5 + r() * 3 }));
})();

export function AutomneDefs(): ReactElement {
  return (
    <>
      <linearGradient id="fa-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#5a3a1a"], [0.5, "#3a2410"], [1, "#24160a"]]} />
      </linearGradient>
      <radialGradient id="fa-glow" cx="50%" cy="40%" r="80%">
        <Stops s={[[0, "#e8a040"], [0.6, "#8a4a14"], [1, "#3a1c08"]]} />
      </radialGradient>
      <Mat id="fa-crate" s={[[0, "#8a5a2a"], [0.2, "#c8925a"], [0.4, "#a8743e"], [0.6, "#d8a46a"], [0.8, "#9a6630"], [1, "#b8844a"]]} />
      <radialGradient id="fa-pumpkin" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#ffc070"], [0.5, "#e8701a"], [1, "#8a3404"]]} />
      </radialGradient>
      <radialGradient id="fa-apple" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ff9a8a"], [0.5, "#c81a1a"], [1, "#5a0808"]]} />
      </radialGradient>
      <clipPath id="fa-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="fa-forest" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#fa-glow)" />
        {[14, 40, 180, 206].map((x, i) => (
          <rect key={x} x={x - 4} y="0" width={6 + (i % 2) * 4} height="240" fill="#2a1608" opacity="0.5" />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.18" />
        <InnerShadow d={WIN} clip="fa-clip" />
        <path d={WIN} fill="none" stroke="#3a1a08" strokeWidth="2" />
        {/* Caisse de la recolte */}
        <rect x="10" y="246" width="200" height="54" rx="3" fill="url(#fa-crate)" stroke="#3a2008" strokeWidth="1" />
        {[264, 282].map((y) => (
          <line key={y} x1="10" y1={y} x2="210" y2={y} stroke="#5a3a14" strokeWidth="1" />
        ))}
        {[[14, 250], [206, 250], [14, 296], [206, 296]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.4" fill="#3a2008" />
        ))}
        <path d={rrect(40, 250, 140, 44, 3)} fill="#2a1608" stroke="#e0a040" strokeWidth="1" />
        {/* Citrouilles et pommes */}
        {[[22, 240, 1.2], [198, 240, 1]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx="-5" cy="0" rx="7" ry="9" fill="url(#fa-pumpkin)" />
            <ellipse cx="5" cy="0" rx="7" ry="9" fill="url(#fa-pumpkin)" />
            <ellipse cx="0" cy="0" rx="7" ry="10" fill="url(#fa-pumpkin)" stroke="#8a3404" strokeWidth="0.4" />
            <path d="M0 -10 C0 -13 2 -15 3 -15" stroke="#4a5a1a" strokeWidth="1.6" fill="none" />
          </g>
        ))}
        {[[40, 244], [180, 244]].map(([x, y], i) => (
          <g key={`a${i}`}>
            <circle cx={x} cy={y} r="5" fill="url(#fa-apple)" />
            <path d={`M${x} ${y - 5} V${y - 8}`} stroke="#3a2008" strokeWidth="0.8" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Automne({ card, day }: P) {
  return (
    <div className="sk sk-automne" style={{ "--fr-mask": FA_MASK } as CSSProperties}>
      <Win x={34} y={44} w={152} h={182} r={8} className="fa-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="fa-frame">
        <use href="#fa-forest" />
      </Layer>
      <Layer className="fa-live">
        {WREATH.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y})`}>
            <path className={i % 7 ? undefined : "fa-rustle"} d={SHAPES[l.k]} transform={`rotate(${l.r}) scale(${l.s})`} fill={COLORS[l.c]} stroke="#3a1206" strokeWidth="0.4" />
          </g>
        ))}
        {FALL.map((f, i) => (
          <g key={`f${i}`} className="fa-fall" style={{ "--t": `${f.t}s`, "--d": `${f.d}s` } as CSSProperties}>
            <path d={SHAPES[f.k]} transform={`translate(${f.x} 0) scale(0.9)`} fill={COLORS[f.c]} stroke="#3a1206" strokeWidth="0.4" />
          </g>
        ))}
      </Layer>
      <div className="fa-name fr-line" style={{ fontSize: fit(card.name, 1.15, 13) }}>
        {card.name}
      </div>
      <div className="fa-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · récolte {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const FA_MASK = frameMask(WIN);
