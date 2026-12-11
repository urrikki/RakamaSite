import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./nacre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Nacre » (id hublot), version du 2026-12-08.
// Sous la mer : l'image plonge sous une surface qui ondule (le haut reste
// a l'air libre), la lumiere danse en reflets sur elle, des bulles montent.
// Au fond, des algues qui se balancent, du corail, et une huitre ouverte
// dont la perle brille sous le rang. Le jour : autant de petits poissons qui
// traversent la carte.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SURFACE = "M0 56 Q27.5 50 55 56 T110 56 T165 56 T220 56 T275 56 T330 56 T385 56 T440 56 V320 H0 Z";
const BUBBLES = Array.from({ length: 12 }, (_, i) => ({ x: 14 + ((i * 53) % 192), dl: (i * 0.61) % 5, r: 0.9 + (i % 3) * 0.6 }));
const WEEDS: [number, number, number, string][] = [
  [14, 307, 70, "#2a8a5a"],
  [26, 307, 52, "#3aa06a"],
  [196, 307, 62, "#2a8a5a"],
  [206, 307, 44, "#4ab07a"],
];

export function NacreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kw-deep" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(40,150,200,0.18)"], [0.55, "rgba(10,70,130,0.35)"], [0.8, "rgba(4,30,70,0.85)"], [1, "#021028"]]} />
      </linearGradient>
      <radialGradient id="kw-pearl" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.5, "#f0e8f4"], [0.8, "#d0c4e0"], [1, "#a89cc0"]]} />
      </radialGradient>
      <linearGradient id="kw-shell" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f8e8f0"], [0.35, "#c8d8f4"], [0.65, "#f4d8e4"], [1, "#a8b8d8"]]} />
      </linearGradient>
    </>
  );
}

export function Nacre({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kw">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="kw-caustic" />
      <Layer className="kw-live">
        {/* Eau sous la surface */}
        <g className="kw-sea">
          <path d={SURFACE} fill="url(#kw-deep)" />
          <path d="M0 56 Q27.5 50 55 56 T110 56 T165 56 T220 56 T275 56 T330 56 T385 56 T440 56" fill="none" stroke="#e8fbff" strokeWidth="1.2" opacity="0.8" />
        </g>
        {/* Algues */}
        {WEEDS.map(([x, y, h, c], i) => (
          <path
            key={i}
            className="kw-weed"
            style={{ "--i": i, transformOrigin: `${x}px ${y}px` } as CSSProperties}
            d={`M${x - 3} ${y} C${x - 10} ${y - h * 0.3} ${x + 8} ${y - h * 0.6} ${x} ${y - h} C${x + 12} ${y - h * 0.6} ${x - 4} ${y - h * 0.3} ${x + 3} ${y} Z`}
            fill={c}
          />
        ))}
        {/* Corail */}
        <g fill="none" strokeLinecap="round">
          <path d="M44 307 C42 296 36 290 30 280 M40 296 C44 288 50 284 54 274 M34 286 C30 282 26 280 22 272 M49 283 C54 282 58 280 62 276 M44 307 C46 300 52 296 58 292" stroke="#f0607a" strokeWidth="2.6" />
          <path d="M178 307 C180 298 186 292 192 284 M182 298 C176 292 172 288 168 280 M188 288 C192 286 196 286 200 282" stroke="#f0907a" strokeWidth="2.2" />
        </g>
        {[[30, 280], [54, 274], [22, 272], [62, 276], [192, 284], [168, 280], [200, 282]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" fill={i < 4 ? "#ff8aa0" : "#ffb09a"} />
        ))}
        {/* Huitre et perle */}
        <path d="M86 302 Q110 314 134 302 Q130 290 110 288 Q90 290 86 302 Z" fill="url(#kw-shell)" stroke="#6a7aa0" strokeWidth="0.5" />
        <path d="M88 296 Q84 270 110 264 Q136 270 132 296 Q110 288 88 296 Z" fill="url(#kw-shell)" stroke="#6a7aa0" strokeWidth="0.5" className="kw-lid" />
        <circle cx="110" cy="294" r="7.5" fill="url(#kw-pearl)" className="kw-pearl" />
        {/* Bulles */}
        {BUBBLES.map((b, i) => (
          <circle key={i} className="kw-bubble" style={{ "--dl": `${b.dl}s` } as CSSProperties} cx={b.x} cy="300" r={b.r} fill="rgba(255,255,255,0.15)" stroke="#e8fbff" strokeWidth="0.5" />
        ))}
        {/* Poissons du jour */}
        {Array.from({ length: d }, (_, i) => (
          <g key={i} className="kw-fish" style={{ "--i": i, "--y": `${80 + ((i * 37) % 120)}px` } as CSSProperties}>
            <path d="M0 0 Q6 -4 12 0 Q6 4 0 0 Z M12 0 L17 -3.5 V3.5 Z" fill={i % 2 ? "#ffb030" : "#ff6a4a"} stroke="#5a2a10" strokeWidth="0.3" />
            <circle cx="3.2" cy="-0.6" r="0.6" fill="#1a0a04" />
          </g>
        ))}
      </Layer>
      <div className="kw-rank">{rankTxt(card.rank)}</div>
      <div className="kw-name fr-line" style={{ fontSize: fit(card.name, 1.5, 13, 0.9) }}>
        {card.name}
      </div>
      <div className="kw-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
