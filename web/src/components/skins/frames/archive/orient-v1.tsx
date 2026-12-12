import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./orient-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Orient-Express » (id annees-folles), version du 2026-12-08.
// Un compartiment de train de luxe des annees 20 : marqueterie d'acajou a
// eventails Art deco, appliques allumees, et l'image dans la fenetre au
// cadre de laiton, store plisse a demi baisse. Au bas de la vitre, le
// paysage defile (collines, poteaux telegraphiques). Le nom est grave sur
// la plaque de laiton ; la plaque bleue de la voiture donne le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = { x: 24, y: 28, w: 172, h: 172, r: 14 };
const WIN_D = rrect(WIN.x, WIN.y, WIN.w, WIN.h, WIN.r);
const HILLS = "M0 200 L0 182 Q30 166 60 178 T120 172 T180 180 T240 170 T300 178 T360 172 T400 180 L400 200 Z";
const FAN = (cx: number, cy: number, r: number) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI + (i / 8) * Math.PI;
    return `M${cx} ${cy} L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

export function OrientDefs(): ReactElement {
  return (
    <>
      <linearGradient id="jt-wood" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a1208"], [0.3, "#6a2812"], [0.5, "#7a3418"], [0.7, "#6a2812"], [1, "#3a1208"]]} />
      </linearGradient>
      <linearGradient id="jt-brass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0b0"], [0.35, "#c89a40"], [0.6, "#f8e090"], [1, "#8a6420"]]} />
      </linearGradient>
      <linearGradient id="jt-blind" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f4e8cc"], [1, "#d8c8a0"]]} />
      </linearGradient>
      <radialGradient id="jt-lamp" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "rgba(255,220,150,0.8)"], [1, "rgba(255,200,120,0)"]]} />
      </radialGradient>
      <clipPath id="jt-glass">
        <path d={WIN_D} />
      </clipPath>
      <symbol id="jt-coupe" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN_D}`} fillRule="evenodd" fill="url(#jt-wood)" />
        {/* Marqueterie : filets clairs et eventails */}
        <g fill="none" stroke="#d8a060" strokeWidth="0.5" opacity="0.7">
          <path d="M8 8 H212 V299 H8 Z M12 12 H208 V295 H12 Z" />
          <path d={FAN(110, 300, 40)} />
          <path d="M70 300 A40 40 0 0 1 150 300 M80 300 A30 30 0 0 1 140 300" />
        </g>
        {/* Cadre de laiton */}
        <path d={WIN_D} fill="none" stroke="url(#jt-brass)" strokeWidth="5" />
        <path d={rrect(WIN.x - 4, WIN.y - 4, WIN.w + 8, WIN.h + 8, WIN.r + 4)} fill="none" stroke="#2a0c04" strokeWidth="0.8" />
        {/* Store plisse */}
        <g clipPath="url(#jt-glass)">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height="18" fill="url(#jt-blind)" />
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M${WIN.x} ${WIN.y + 3.5 * (i + 1)} H${WIN.x + WIN.w}`} stroke="#b8a478" strokeWidth="0.5" />
          ))}
          <rect x={WIN.x} y={WIN.y + 17} width={WIN.w} height="2.4" fill="url(#jt-brass)" />
        </g>
        {/* Appliques */}
        {[12, 208].map((x) => (
          <g key={x}>
            <path d={`M${x - 4} 120 H${x + 4} L${x + 3} 128 H${x - 3} Z`} fill="url(#jt-brass)" />
            <path d={`M${x - 5} 106 L${x} 96 L${x + 5} 106 Z`} fill="#f8ecd0" stroke="url(#jt-brass)" strokeWidth="0.6" />
            <rect x={x - 5} y="106" width="10" height="14" fill="#f8ecd0" opacity="0.9" />
          </g>
        ))}
        {/* Plaque de laiton */}
        <path d={rrect(22, 210, 176, 40, 4)} fill="url(#jt-brass)" stroke="#5a3a10" strokeWidth="0.8" />
        <path d={rrect(26, 214, 168, 32, 2)} fill="none" stroke="#8a6420" strokeWidth="0.5" />
        {/* Plaque de la voiture */}
        <path d={rrect(58, 258, 104, 20, 3)} fill="#1a2a6a" stroke="url(#jt-brass)" strokeWidth="1.4" />
      </symbol>
    </>
  );
}

export function Orient({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jt">
      <Win x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} r={WIN.r}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="jt-live">
        <g clipPath="url(#jt-glass)">
          <g className="jt-hills">
            <path d={HILLS} fill="#2a1a3a" opacity="0.82" />
          </g>
          <g className="jt-poles">
            {[0, 110].map((x) => (
              <g key={x}>
                <path d={`M${x + 30} 200 V160 M${x + 24} 166 H${x + 36}`} stroke="#140a1a" strokeWidth="1.6" />
                <path d={`M${x + 36} 166 Q${x + 85} 176 ${x + 140} 166`} fill="none" stroke="#140a1a" strokeWidth="0.4" />
              </g>
            ))}
          </g>
        </g>
      </Layer>
      <Layer>
        <use href="#jt-coupe" />
      </Layer>
      <Layer className="jt-live">
        {[12, 208].map((x, i) => (
          <circle key={x} className="jt-glow" style={{ "--i": i } as CSSProperties} cx={x} cy="110" r="16" fill="url(#jt-lamp)" />
        ))}
        <g className="jt-tassel">
          <path d="M110 47 V58" stroke="#8a6420" strokeWidth="0.6" />
          <path d="M107 58 H113 L112 66 H108 Z" fill="#c8102e" />
        </g>
      </Layer>
      <div className="jt-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jt-anime fr-line">{card.anime || "—"}</div>
      <div className="jt-car">
        Voiture {d} · {rankTxt(card.rank)}
      </div>
    </div>
  );
}
