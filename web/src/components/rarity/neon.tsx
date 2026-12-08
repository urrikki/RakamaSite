import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { FULL, InnerShadow, Layer, Stops, Win, chamfer, fit, frameMask } from "../skins/frames/kit";
import { R_TIERS, tierInfo, type RTier } from "./kit";
import "./neon.css";

// ─────────────────────────────────────────────────────────────
// Style « Néon » (UR / MYTH au choix) : l'ecran d'un cockpit holographique.
// Coque sombre quadrillee, fenetre a pans coupes cerclee d'un tube de neon,
// regles graduees, bandeau d'identification et jauge d'energie (5 ou 6
// segments). UR : cyan et or. MYTH : magenta et rouge.
// Animation : le neon gresille, une ligne de balayage descend sur l'image,
// les viseurs pulsent, le nom a des sursauts de glitch.
// ─────────────────────────────────────────────────────────────

const WIN = chamfer(18, 34, 184, 194, 16);

const PAL: Record<RTier, { a: string; b: string; top: string; bot: string; ink: string }> = {
  UR: { a: "#38f0ff", b: "#ffd447", top: "#0c1a2e", bot: "#03060c", ink: "#dcfbff" },
  MYTH: { a: "#ff3fb0", b: "#ff5a3d", top: "#22071a", bot: "#070108", ink: "#ffe2f3" },
};

/** Segment de jauge (parallelogramme) */
const seg = (x: number) => `M${x + 4} 286 H${x + 22} L${x + 18} 296 H${x} Z`;

export function NeonDefs(): ReactElement {
  return (
    <>
      <clipPath id="nx-clip">
        <path d={WIN} />
      </clipPath>
      <linearGradient id="nx-holo" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#7af8ff"], [0.25, "#b98bff"], [0.5, "#ff7ad9"], [0.75, "#ffe27a"], [1, "#7af8ff"]]} />
      </linearGradient>
      {R_TIERS.map((t) => {
        const p = PAL[t];
        const n = t === "MYTH" ? 6 : 5;
        return (
          <g key={t}>
            <linearGradient id={`nx-body-${t}`} x1="0" y1="0" x2="0.3" y2="1">
              <Stops s={[[0, p.top], [1, p.bot]]} />
            </linearGradient>
            <pattern id={`nx-grid-${t}`} width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0 H0 V10" fill="none" stroke={p.a} strokeWidth="0.4" opacity="0.22" />
            </pattern>
            <symbol id={`nx-${t}`} viewBox="0 0 220 307">
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#nx-body-${t})`} />
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#nx-grid-${t})`} />
              <InnerShadow d={WIN} clip="nx-clip" />
              {/* Coque : pans et rivets */}
              <path d={chamfer(4, 4, 212, 299, 12)} fill="none" stroke={p.a} strokeWidth="0.8" opacity="0.5" />
              <path d={chamfer(12, 28, 196, 206, 20)} fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.18" />
              {/* Bandeau du haut */}
              <path d="M8 8 H140 L132 26 H8 Z" fill="#000" opacity="0.55" stroke={p.a} strokeWidth="0.8" />
              <path d="M146 8 H212 V26 H138 Z" fill={p.b} />
              <path d="M146 8 H212 V26 H138 Z" fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.5" />
              {/* Regle graduee a gauche, blocs a droite */}
              {Array.from({ length: 31 }, (_, i) => (
                <path key={i} d={`M5 ${44 + i * 6} H${i % 5 === 0 ? 14 : 10}`} stroke={p.a} strokeWidth="0.8" opacity={i % 5 === 0 ? 0.9 : 0.5} />
              ))}
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={207} y={48 + i * 14} width="8" height="9" fill={p.a} opacity={0.15 + ((i * 7) % 5) * 0.12} />
              ))}
              {/* Panneau du nom */}
              <path d={chamfer(14, 238, 192, 42, 10)} fill="#000" opacity="0.6" />
              <path d={chamfer(14, 238, 192, 42, 10)} fill="none" stroke={p.b} strokeWidth="1.2" />
              <path d="M30 238 H190" stroke={p.b} strokeWidth="2.6" />
              {/* Jauge d'energie */}
              {Array.from({ length: 6 }, (_, i) => (
                <path
                  key={i}
                  d={seg(40 + i * 24)}
                  fill={i < n ? p.a : "#fff"}
                  opacity={i < n ? 0.95 : 0.08}
                  stroke={p.a}
                  strokeWidth="0.5"
                />
              ))}
              <path d="M18 291 H34 M186 291 H202" stroke={p.a} strokeWidth="0.8" opacity="0.6" />
            </symbol>
          </g>
        );
      })}
    </>
  );
}

/** `day` : carte d'evenement (la pastille montre le jour au lieu de la rarete) */
export function Neon({ card, day }: { card: CardT; day?: number }) {
  const { tier, label, icon } = tierInfo(card);
  const p = PAL[tier];
  const style = { "--fr-mask": NX_MASK, "--nx-a": p.a, "--nx-b": p.b, "--nx-ink": p.ink } as CSSProperties;
  const tube = icon ? "url(#nx-holo)" : p.a;
  return (
    <div className="sk sk-neon" data-tier={tier} style={style}>
      <Win x={18} y={34} w={184} h={194} className="nx-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        {icon && <div className="ic-rays" />}
        <i className="nx-scan" />
        <i className="nx-lines" />
      </Win>
      <Layer>
        <use href={`#nx-${tier}`} />
      </Layer>
      <Layer className="nx-live">
        {/* Tube de neon : halo en traits superposes, sans flou */}
        <g className={`nx-tube ${icon ? "is-holo" : ""}`} fill="none" stroke={tube}>
          <path d={WIN} strokeWidth="7" opacity="0.18" />
          <path d={WIN} strokeWidth="3.6" opacity="0.45" />
          <path d={WIN} strokeWidth="1.4" />
          <path d={WIN} strokeWidth="0.5" stroke="#fff" opacity="0.9" />
        </g>
        {/* Viseurs aux coins de l'image */}
        <g className="nx-aim" fill="none" stroke={p.b} strokeWidth="1.6">
          <path d="M30 56 V44 H42 M178 44 H190 V56 M190 206 V218 H178 M42 218 H30 V206" />
        </g>
      </Layer>
      <div className="nx-head fr-line">
        <span>{icon ? "TOP 100" : "RANG"}</span> {card.rank ? `#${card.rank}` : "#5000+"}
      </div>
      <div className="nx-tier" title={day ? `Jour ${day} sur 7` : label}>
        {day ? `J${day}` : tier}
      </div>
      <div className="nx-name fr-line" style={{ fontSize: fit(card.name, 1.05, 14, 0.7) }}>
        {card.name}
      </div>
      <div className="nx-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const NX_MASK = frameMask(WIN);
