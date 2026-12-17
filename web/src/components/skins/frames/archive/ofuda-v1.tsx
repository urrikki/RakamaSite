import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./ofuda-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Sceaux » (id kintsugi), version 1 du 2026-12-16.
// Remplace Kintsugi (1/1). Un decor tire des animes d'exorcistes et de
// demons (sorciers, chasseurs de demons) : le perso est scelle.
// Planche de tendance : les talismans de papier (ofuda) couverts de formules
// a l'encre et de sceaux rouges, la corde sacree (shimenawa) et ses papiers
// en zigzag (shide), l'energie maudite violette qui deborde, le sceau rouge
// carre (hanko), le papier de riz fibreux.
// Construction :
//   - l'image plein cadre, un peu assombrie aux bords, lueur violette ;
//   - la corde sacree en travers du haut, avec quatre shide courts ;
//   - talismans accroches le long des deux bords, jamais sur le visage ;
//   - le nom en mincho blanc en bas, le rang sur un sceau rouge.
// Animations :
//   - entree : les talismans tombent et se plaquent, l'encre s'eclaircit ;
//   - boucle : les talismans frissonnent, l'energie violette pulse sur les
//     bords ;
//   - survol : les sceaux s'embrasent (lueur rouge et or), le sceau du rang
//     pulse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SPELLS = ["急急如律令", "悪霊退散", "封印", "結界守護", "破魔", "封"];
/** talismans : x, haut, longueur, inclinaison, texte */
const STRIPS = [
  { x: 6, y: 30, h: 96, r: -4, t: 0 },
  { x: 26, y: 46, h: 70, r: 3, t: 4 },
  { x: 4, y: 150, h: 80, r: 5, t: 1 },
  { x: 192, y: 28, h: 104, r: 4, t: 3 },
  { x: 173, y: 44, h: 62, r: -3, t: 5 },
  { x: 194, y: 158, h: 74, r: -5, t: 2 },
];

export function OfudaDefs() {
  return (
    <>
      <filter id="of-paper" x="0" y="0" width="1" height="1">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.25" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.88  0 0 0 0 0.76  0 0 0 -0.55 1" result="f" />
        <feComposite in="f" in2="SourceGraphic" operator="in" />
      </filter>
      <linearGradient id="of-rope" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f3e3b0"], [0.35, "#d6b86a"], [0.7, "#9a7a34"], [1, "#5a4416"]]} />
      </linearGradient>
    </>
  );
}

function Strip({ s, i }: { s: (typeof STRIPS)[number]; i: number }) {
  const w = 17;
  const chars = [...SPELLS[s.t]];
  return (
    <g className="of-strip" style={{ "--d": `${(0.15 + i * 0.12).toFixed(2)}s`, "--w": `${(2.4 + i * 0.37).toFixed(2)}s`, transformOrigin: `${s.x + w / 2}px ${s.y}px` } as CSSProperties} transform={`rotate(${s.r} ${s.x + w / 2} ${s.y})`}>
      <rect x={s.x + 0.8} y={s.y + 1.2} width={w} height={s.h} fill="#000" opacity="0.35" />
      <rect x={s.x} y={s.y} width={w} height={s.h} fill="#efe6cc" />
      <rect x={s.x} y={s.y} width={w} height={s.h} filter="url(#of-paper)" />
      <rect x={s.x + 1.4} y={s.y + 1.4} width={w - 2.8} height={s.h - 2.8} fill="none" stroke="#b81e1e" strokeWidth="0.55" />
      <g className="of-ink">
        {chars.map((c, k) => (
          <text key={k} x={s.x + w / 2} y={s.y + 14 + k * ((s.h - 26) / Math.max(1, chars.length - 1 || 1))} textAnchor="middle" fontSize="10" fontFamily="'Ma Shan Zheng', serif" fill="#1a1010">
            {c}
          </text>
        ))}
      </g>
      <rect className="of-seal" x={s.x + 4} y={s.y + s.h - 13} width={9} height={9} rx="1" fill="#c8241c" />
      <circle cx={s.x + w / 2} cy={s.y + 3} r="1.4" fill="#6a4a1a" />
    </g>
  );
}

/** shide : papier en zigzag sous la corde */
const shide = (x: number, y: number, l: number) => {
  const s = l / 4;
  return `M${x} ${y} h9 v${s} h-6 v${s} h6 v${s} h-6 v${s} h-3 v${-s} h6 v${-s} h-6 v${-s} h6 v${-s} h-6 Z`;
};

export function Ofuda({ card, day }: P) {
  return (
    <div className="sk sk-of">
      <Win x={0} y={0} w={220} h={307} className="of-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="of-aura" />
      <Layer className="of-art">
        {STRIPS.map((s, i) => (
          <Strip key={i} s={s} i={i} />
        ))}
        <g className="of-rope">
          <path d="M-6 14 Q110 34 226 14" fill="none" stroke="#3a2a0a" strokeWidth="11.5" opacity="0.4" transform="translate(0 1.5)" />
          <path d="M-6 14 Q110 34 226 14" fill="none" stroke="url(#of-rope)" strokeWidth="10.5" />
          <path d="M-6 14 Q110 34 226 14" fill="none" stroke="#5a4416" strokeWidth="10.5" strokeDasharray="1.6 3.2" opacity="0.65" />
          {[46, 84, 136, 174].map((x, k) => (
            <path key={x} className="of-shide" d={shide(x, 20 + Math.sin((x / 220) * Math.PI) * 8, 30)} fill="#fbf7ec" stroke="#cfc6ae" strokeWidth="0.3" style={{ "--d": `${(k * 0.4).toFixed(1)}s` } as CSSProperties} />
          ))}
        </g>
      </Layer>
      <div className="of-txt">
        <div className="of-name fr-line" style={{ fontSize: fit(card.name, 1.8, 12, 1) }}>
          {card.name}
        </div>
        <div className="of-anime fr-line">
          {card.anime || "—"} · {day}ᵉ nuit
        </div>
      </div>
      <div className="of-hanko">
        <span>{rankTxt(card.rank)}</span>
      </div>
    </div>
  );
}
