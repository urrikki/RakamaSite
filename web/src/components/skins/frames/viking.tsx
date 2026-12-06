import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./viking.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Viking » (id cassette) : le flanc d'un drakkar.
// Bordages de chene a clins, tete de dragon sculptee en proue, boucliers
// peints a umbo de fer, bande d'entrelacs, inscription runique.
// Animation : les boucliers se posent, l'oeil du dragon rougeoie,
// la frise de runes defile.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 50, 152, 174, 4);
const SHIELDS = [70, 112, 154, 196].flatMap((y, i) => [
  { x: 16, y, c: ["#a8201a", "#e8d8b0", "#1a3a6a", "#e8b030"][i] },
  { x: 204, y, c: ["#1a3a6a", "#e8b030", "#a8201a", "#e8d8b0"][i] },
]);
/** Runes (futhark simplifie), traits en 6 x 10 */
const RUNES = [
  "M1 0 V10 M1 2 L5 0 M1 5 L5 3", "M1 0 V10 M1 0 L5 3 L1 6", "M3 0 V10 M3 3 L0 0 M3 3 L6 0", "M1 0 V10 M5 0 V10 M1 2 L5 6",
  "M1 0 V10 M1 0 L5 2 L1 4 L5 6 L1 8", "M1 0 V10 M1 5 L5 0 M1 5 L5 10", "M0 0 L6 10 M6 0 L0 10", "M3 0 V10 M0 3 L3 0 L6 3",
];

/** Entrelacs : chaine de boucles le long d'une bande horizontale */
function knot(y: number): string {
  let d = "";
  for (let x = 12; x < 208; x += 14) d += `M${x} ${y} C${x + 4} ${y - 6} ${x + 10} ${y - 6} ${x + 14} ${y} C${x + 10} ${y + 6} ${x + 4} ${y + 6} ${x} ${y} `;
  return d;
}

export function VikingDefs(): ReactElement {
  return (
    <>
      <Mat id="vk-oak" s={[[0, "#2a1608"], [0.2, "#5a361a"], [0.36, "#7a4e2a"], [0.52, "#4a2c12"], [0.7, "#6a4422"], [0.88, "#2e1a08"], [1, "#5a361a"]]} />
      <Mat id="vk-iron" s={[[0, "#1a1a1e"], [0.25, "#7a7a84"], [0.45, "#3a3a42"], [0.7, "#9a9aa4"], [1, "#2a2a30"]]} />
      <linearGradient id="vk-sea" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a5a6a"], [1, "#0a1a24"]]} />
      </linearGradient>
      <radialGradient id="vk-boss" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#c8c8d0"], [0.5, "#5a5a62"], [1, "#1a1a1e"]]} />
      </radialGradient>
      <clipPath id="vk-out">
        <path d={`${FULL} ${WIN}`} clipRule="evenodd" />
      </clipPath>
      <clipPath id="vk-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="vk-ship" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#vk-oak)" />
        {/* Clins : planches qui se recouvrent */}
        <g clipPath="url(#vk-out)">
        {Array.from({ length: 22 }, (_, i) => (
          <g key={i}>
            <line x1="0" y1={10 + i * 14} x2="220" y2={10 + i * 14} stroke="#1a0c04" strokeWidth="1.2" />
            <line x1="0" y1={11.4 + i * 14} x2="220" y2={11.4 + i * 14} stroke="#a87a4a" strokeWidth="0.5" opacity="0.5" />
          </g>
        ))}
        </g>
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Bande d'entrelacs au-dessus de l'image */}
        <rect x="4" y="34" width="212" height="12" fill="#1a0c04" />
        <path d={knot(40)} fill="none" stroke="#c8a060" strokeWidth="1.4" />
        {/* Encadrement : fer plat et clous */}
        <InnerShadow d={WIN} clip="vk-clip" />
        <path d={rrect(30, 46, 160, 182, 6)} fill="none" stroke="url(#vk-iron)" strokeWidth="4" />
        <path d={WIN} fill="none" stroke="#0a0604" strokeWidth="1" />
        {[46, 228].map((y) => [40, 80, 110, 140, 180].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="url(#vk-boss)" />))}
        {/* Bande runique */}
        <rect x="4" y="236" width="212" height="20" fill="#1a0c04" stroke="#c8a060" strokeWidth="0.8" />
        {/* Mer sous la coque */}
        <path d="M0 307 V290 Q20 284 40 290 T80 290 T120 290 T160 290 T200 290 T240 290 V307 Z" fill="url(#vk-sea)" />
      </symbol>
    </>
  );
}

export function Viking({ card, day }: P) {
  const half = Array.from({ length: 18 }, (_, i) => RUNES[(i * 5 + day) % RUNES.length]);
  const runes = [...half, ...half];
  return (
    <div className="sk sk-viking" style={{ "--fr-mask": VK_MASK } as CSSProperties}>
      <Win x={34} y={50} w={152} h={174} r={4} className="vk-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="vk-frame">
        <use href="#vk-ship" />
      </Layer>
      <Layer className="vk-live">
        {/* Frise de runes qui defile (deux copies pour boucler) */}
        <svg x="6" y="236" width="208" height="20" viewBox="0 0 208 20" overflow="hidden">
          <g className="vk-runes">
            {runes.map((d, i) => (
              <path key={i} d={d} transform={`translate(${4 + i * 11.6} 5)`} fill="none" stroke="#e8c88a" strokeWidth="1" strokeLinecap="round" />
            ))}
          </g>
        </svg>
        {/* Boucliers peints */}
        {SHIELDS.map((s, i) => (
          <g key={i} className="vk-shield" style={{ "--i": i } as CSSProperties}>
            <circle cx={s.x} cy={s.y} r="13" fill={s.c} stroke="#1a0c04" strokeWidth="1.4" />
            <path d={`M${s.x - 13} ${s.y} H${s.x + 13} M${s.x} ${s.y - 13} V${s.y + 13}`} stroke="#1a0c04" strokeWidth="0.6" opacity="0.5" />
            <circle cx={s.x} cy={s.y} r="13" fill="none" stroke="url(#vk-iron)" strokeWidth="1.6" />
            <circle cx={s.x} cy={s.y} r="4" fill="url(#vk-boss)" />
          </g>
        ))}
        {/* Tete de dragon en proue (cimier) */}
        <path d="M76 34 C74 22 82 10 96 6 C106 2 120 4 132 8 L150 9 L140 14 L148 19 L130 19 C124 23 116 23 110 21 C104 25 98 30 98 34 Z" fill="url(#vk-oak)" stroke="#1a0c04" strokeWidth="1" />
        <path d="M134 9.6 L136 12 L138 10.4 L140 12.6 M134 18.4 L136 16.4 L138 18 L140 16" fill="none" stroke="#f2dcac" strokeWidth="0.6" />
        <path d="M96 6 C90 -2 80 2 84 8 M106 4 C104 -4 94 -6 94 1 M116 4 C116 -2 108 -4 106 1" fill="none" stroke="#1a0c04" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M82 30 C84 22 90 16 98 14 M86 34 C90 28 96 24 104 22" fill="none" stroke="#c8a060" strokeWidth="0.8" />
        <circle className="vk-eye" cx="120" cy="10.6" r="2" fill="#ff3a1a" />
      </Layer>
      <div className="vk-name fr-line" style={{ fontSize: fit(card.name, 1.15, 15) }}>
        {card.name}
      </div>
      <div className="vk-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · saga {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const VK_MASK = frameMask(WIN);
