import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt } from "./kit";
import "./jukebox.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Jukebox » (id comics) : un juke-box des annees 50.
// Arche de tubes lumineux qui changent de couleur, chromes, grille
// du haut-parleur, selecteur de titres, disque qui tourne sur la platine.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M30 226 V112 A80 80 0 0 1 190 112 V226 Z";

export function JukeboxDefs(): ReactElement {
  return (
    <>
      <Mat id="ju-chrome" s={[[0, "#5c626e"], [0.16, "#f4f6fa"], [0.32, "#9aa1ad"], [0.5, "#ffffff"], [0.66, "#7b8290"], [0.82, "#e6e9ef"], [1, "#4d525c"]]} />
      <Mat id="ju-wood" s={[[0, "#3a1a0a"], [0.3, "#7a3a1a"], [0.5, "#5a2a12"], [0.7, "#8a4a22"], [1, "#3a1a0a"]]} />
      <linearGradient id="ju-tube" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#ff3a8a"], [0.25, "#ffb03a"], [0.5, "#5aff9a"], [0.75, "#3ad0ff"], [1, "#b05aff"]]} />
      </linearGradient>
      <pattern id="ju-grille" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#1a1414" />
        <circle cx="3" cy="3" r="1.4" fill="#4a3a32" />
      </pattern>
      <clipPath id="ju-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ju-box" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ju-wood)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.18" />
        {/* Eventail chrome et or dans les coins du haut */}
        {Array.from({ length: 19 }, (_, i) => {
          const a = Math.PI + (i / 18) * Math.PI;
          return <line key={`r${i}`} x1={110 + 100 * Math.cos(a)} y1={112 + 100 * Math.sin(a)} x2={110 + 150 * Math.cos(a)} y2={112 + 150 * Math.sin(a)} stroke={i % 2 ? "#e8c063" : "#f4f6fa"} strokeWidth="1.4" opacity="0.55" />;
        })}
        {/* Pilastres de bois cannele */}
        {[3, 7, 207, 211].map((x) => (
          <line key={x} x1={x} y1="120" x2={x} y2="228" stroke="#1e0c04" strokeWidth="1.2" />
        ))}
        {/* Arches chromees autour des tubes */}
        <path d="M14 230 V112 A96 96 0 0 1 206 112 V230" fill="none" stroke="url(#ju-chrome)" strokeWidth="5" />
        <path d="M22 230 V112 A88 88 0 0 1 198 112 V230" fill="none" stroke="#120808" strokeWidth="6" />
        <InnerShadow d={WIN} clip="ju-clip" />
        <path d={WIN} fill="none" stroke="url(#ju-chrome)" strokeWidth="3" />
        {/* Grille du haut-parleur et selecteur */}
        <rect x="14" y="234" width="192" height="66" rx="8" fill="url(#ju-grille)" stroke="url(#ju-chrome)" strokeWidth="2.4" />
        <rect x="40" y="240" width="140" height="30" rx="4" fill="#fff6e0" stroke="url(#ju-chrome)" strokeWidth="1.6" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={46 + i * 13.2} y="276" width="9" height="7" rx="1.5" fill="url(#ju-chrome)" stroke="#2a2a33" strokeWidth="0.4" />
        ))}
        {/* Coiffe chromee */}
        <path d="M60 16 Q110 0 160 16" fill="none" stroke="url(#ju-chrome)" strokeWidth="3" />
      </symbol>
    </>
  );
}

export function Jukebox({ card, day }: P) {
  return (
    <div className="sk sk-jukebox" style={{ "--fr-mask": JU_MASK } as CSSProperties}>
      <Win x={30} y={32} w={160} h={194} className="ju-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ju-frame">
        <use href="#ju-box" />
      </Layer>
      <Layer className="ju-live">
        {/* Tube lumineux : la couleur defile */}
        <path className="ju-tube" d="M18 230 V112 A92 92 0 0 1 202 112 V230" fill="none" stroke="url(#ju-tube)" strokeWidth="4" strokeLinecap="round" />
        {/* Bulles qui montent dans les tubes droits */}
        {[18, 202].flatMap((x, k) =>
          Array.from({ length: 5 }, (_, i) => (
            <circle key={`${k}-${i}`} className="ju-bubble" style={{ "--i": i + k * 0.5 } as CSSProperties} cx={x} cy="228" r={0.9 + (i % 3) * 0.3} fill="#fff" />
          )),
        )}
        {/* Disque sur la platine (coin haut droit, hors visage) */}
        <g className="ju-disc">
          <circle cx="196" cy="24" r="18" fill="#0c0c0c" />
          {[15, 12, 9].map((r) => (
            <circle key={r} cx="196" cy="24" r={r} fill="none" stroke="#2a2a2a" strokeWidth="0.6" />
          ))}
          <circle cx="196" cy="24" r="5.6" fill="#e83a3a" />
          <circle cx="196" cy="24" r="1" fill="#0c0c0c" />
          <path d="M184 12 A17 17 0 0 1 206 10" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.4" />
        </g>
      </Layer>
      <div className="ju-name fr-line" style={{ fontSize: fit(card.name, 1.15, 14) }}>
        {card.name}
      </div>
      <div className="ju-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · face {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const JU_MASK = frameMask(WIN);
