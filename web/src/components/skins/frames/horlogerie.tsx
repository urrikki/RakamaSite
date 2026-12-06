import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import { gearPath } from "./steampunk";
import "./horlogerie.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Horlogerie » (id radio) : un mouvement de montre de haute
// horlogerie vu par le fond saphir. Platine a Cotes de Geneve, chemin de
// fer et chiffres romains, rubis, vis bleuies, balancier spiral.
// Animation : le balancier oscille, la roue d'echappement avance par a-coups.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 50, 152, 168, 22);
const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/** Points du chemin de fer, repartis sur le pourtour d'un rectangle arrondi */
function ring(n: number, x: number, y: number, w: number, h: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = 1 / Math.max(Math.abs(c) / (w / 2), Math.abs(s) / (h / 2));
    out.push([x + c * k, y + s * k, a]);
  }
  return out;
}
const TICKS = ring(60, 110, 134, 174, 194);
const HOURS = ring(12, 110, 134, 162, 180);

export function HorlogerieDefs(): ReactElement {
  return (
    <>
      <Mat id="ho-silver" s={[[0, "#6a7078"], [0.16, "#eef0f2"], [0.3, "#a8aeb6"], [0.48, "#ffffff"], [0.64, "#8a9098"], [0.82, "#dde0e4"], [1, "#5a6068"]]} />
      <Mat id="ho-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="ho-blue" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#6a8aff"], [0.5, "#1a2a9a"], [1, "#0a0e4a"]]} />
      </linearGradient>
      <radialGradient id="ho-ruby" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffc8d0"], [0.4, "#e01a3a"], [1, "#5a0010"]]} />
      </radialGradient>
      {/* Cotes de Geneve : bandes diagonales satinees */}
      <pattern id="ho-cotes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <rect width="12" height="12" fill="#c8ccd2" />
        <rect width="6" height="12" fill="#e6e8ec" />
        <rect x="5.4" width="1.2" height="12" fill="#fff" opacity="0.6" />
      </pattern>
      <clipPath id="ho-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ho-movement" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ho-cotes)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Boite : lunette d'or et bague d'argent */}
        <path d={rrect(3, 3, 214, 301, 18)} fill="none" stroke="url(#ho-gold)" strokeWidth="5" />
        <path d={rrect(6, 6, 208, 295, 15)} fill="none" stroke="#5a3a10" strokeWidth="0.6" />
        <path d={`${rrect(22, 36, 176, 196, 32)} ${WIN}`} fillRule="evenodd" fill="#f6f4ee" />
        <path d={rrect(22, 36, 176, 196, 32)} fill="none" stroke="url(#ho-silver)" strokeWidth="2.4" />
        {/* Chemin de fer et index */}
        {TICKS.map(([x, y, a], i) => (
          <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * (i % 5 ? 2.2 : 4.4)} y2={y - Math.sin(a) * (i % 5 ? 2.2 : 4.4)} stroke="#1a1a22" strokeWidth={i % 5 ? 0.5 : 1} />
        ))}
        <InnerShadow d={WIN} clip="ho-clip" />
        <path d={WIN} fill="none" stroke="url(#ho-gold)" strokeWidth="1.8" />
        {/* Ponts et rubis */}
        <path d="M14 244 C40 236 70 240 92 252 L92 300 H14 Z" fill="url(#ho-silver)" stroke="#5a6068" strokeWidth="0.6" />
        <path d="M206 244 C180 236 150 240 128 252 L128 300 H206 Z" fill="url(#ho-silver)" stroke="#5a6068" strokeWidth="0.6" />
        {[[40, 258], [190, 258], [100, 296], [120, 296], [22, 292], [198, 292]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.2" fill="url(#ho-gold)" />
            <circle cx={x} cy={y} r="2" fill="url(#ho-ruby)" />
          </g>
        ))}
        {/* Vis bleuies */}
        {[[22, 30], [198, 30], [80, 290], [140, 290]].map(([x, y], i) => (
          <g key={`v${i}`}>
            <circle cx={x} cy={y} r="3.4" fill="url(#ho-blue)" stroke="#0a0e4a" strokeWidth="0.4" />
            <path d={`M${x - 2.4} ${y + 1} L${x + 2.4} ${y - 1}`} stroke="#0a0e4a" strokeWidth="0.8" />
          </g>
        ))}
        {/* Cartouche du nom : emaille blanc */}
        <path d={rrect(54, 242, 112, 50, 6)} fill="#f6f4ee" stroke="url(#ho-gold)" strokeWidth="1.6" />
      </symbol>
    </>
  );
}

export function Horlogerie({ card, day }: P) {
  return (
    <div className="sk sk-horlo" style={{ "--fr-mask": HO_MASK } as CSSProperties}>
      <Win x={34} y={50} w={152} h={168} r={22} className="ho-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ho-frame">
        <use href="#ho-movement" />
      </Layer>
      <Layer className="ho-live">
        {/* Roue d'echappement (gauche) et balancier spiral (droite) */}
        <g className="ho-escape">
          <path d={gearPath(40, 274, 15, 11, 9)} fill="url(#ho-gold)" stroke="#5a3a10" strokeWidth="0.4" fillRule="evenodd" />
          <circle cx="40" cy="274" r="2" fill="url(#ho-ruby)" />
        </g>
        <g className="ho-balance">
          <circle cx="180" cy="274" r="13" fill="none" stroke="url(#ho-gold)" strokeWidth="2.2" />
          <path d="M167 274 H193 M180 261 V287" stroke="url(#ho-gold)" strokeWidth="1.4" />
          <path d="M180 274 m0 -2 a2 2 0 1 1 -0.1 0 a4 4 0 1 0 4.2 2 a6 6 0 1 1 -8 -4 a8 8 0 1 0 10 -2" fill="none" stroke="#2a3aaa" strokeWidth="0.5" />
        </g>
      </Layer>
      {HOURS.map(([x, y], i) => (
        <span key={i} className="ho-num" style={{ left: `${x / 2.2}%`, top: `${y / 3.07}%` }}>
          {ROMAN[i]}
        </span>
      ))}
      <div className="ho-name fr-line" style={{ fontSize: fit(card.name, 1.05, 11) }}>
        {card.name}
      </div>
      <div className="ho-meta fr-line">
        {rankTxt(card.rank)} · calibre {day}
      </div>
      <div className="ho-anime fr-line">{card.anime}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const HO_MASK = frameMask(WIN);
