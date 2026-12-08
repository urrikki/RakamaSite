import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Layer, Mat, Stops, Win, fit, frameMask, rrect } from "../skins/frames/kit";
import { HEART, R_TIERS, SPARKLE, tierInfo, type RTier } from "./kit";
import "./mignon.css";

// ─────────────────────────────────────────────────────────────
// Style « Mignon » (UR / MYTH au choix) : un biscuit pastel a pois bordé
// de dentelle, une fenetre a oreilles de chat, un nuage pour le nom, un
// noeud et une rangee de coeurs. UR : miel et peche. MYTH : fraise et lilas.
// Animation : les oreilles frémissent, les paillettes scintillent, des
// coeurs montent le long des bords.
// ─────────────────────────────────────────────────────────────

const WIN = rrect(24, 40, 172, 178, 30);
const BODY = rrect(10, 10, 200, 287, 16);

const PAL: Record<RTier, { a: string; b: string; dot: string; lace: string; ink: string; acc: string; accLight: string; heart: string }> = {
  UR: { a: "#ffeab2", b: "#ffcfb8", dot: "#fff7de", lace: "#fffaf0", ink: "#9a5236", acc: "#ff9db4", accLight: "#ffe0e8", heart: "#ffb53d" },
  MYTH: { a: "#ffc6da", b: "#e2bdff", dot: "#ffeaf3", lace: "#fff4fa", ink: "#a13a68", acc: "#ff5f92", accLight: "#ffd6e5", heart: "#ff4d7e" },
};

/** Festons de dentelle tout autour (cercles le long du bord) */
const LACE: [number, number][] = [];
for (let x = 14; x <= 206; x += 12) LACE.push([x, 9], [x, 298]);
for (let y = 21; y <= 286; y += 12) LACE.push([9, y], [211, y]);

/** Nuage du nom : un corps arrondi et des bosses */
const CLOUD: { d?: string; c?: [number, number, number] }[] = [
  { d: rrect(22, 238, 176, 44, 22) },
  { c: [52, 241, 15] },
  { c: [82, 233, 18] },
  { c: [110, 230, 16] },
  { c: [138, 233, 18] },
  { c: [168, 241, 15] },
];

function Cloud({ fill, stroke, w }: { fill: string; stroke?: string; w?: number }) {
  return (
    <g fill={fill} stroke={stroke} strokeWidth={w}>
      {CLOUD.map((s, i) => (s.d ? <path key={i} d={s.d} /> : <circle key={i} cx={s.c![0]} cy={s.c![1]} r={s.c![2]} />))}
    </g>
  );
}

export function MignonDefs(): ReactElement {
  return (
    <>
      {R_TIERS.map((t) => {
        const p = PAL[t];
        const n = t === "MYTH" ? 6 : 5;
        return (
          <g key={t}>
            <linearGradient id={`mi-bg-${t}`} x1="0" y1="0" x2="0.4" y2="1">
              <Stops s={[[0, p.a], [1, p.b]]} />
            </linearGradient>
            <pattern id={`mi-dots-${t}`} width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="2.3" fill={p.dot} />
              <circle cx="12" cy="12" r="2.3" fill={p.dot} />
            </pattern>
            <symbol id={`mi-${t}`} viewBox="0 0 220 307">
              {/* Dentelle puis biscuit a pois */}
              <g fill={p.lace}>
                {LACE.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="6.5" />
                ))}
              </g>
              <path d={`${BODY} ${WIN}`} fillRule="evenodd" fill={`url(#mi-bg-${t})`} />
              <path d={`${BODY} ${WIN}`} fillRule="evenodd" fill={`url(#mi-dots-${t})`} />
              <path d={rrect(15, 15, 190, 277, 12)} fill="none" stroke={p.ink} strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />
              {/* Bord de la fenetre : liseré blanc souligné */}
              <path d={rrect(19, 35, 182, 188, 34)} fill="none" stroke={p.ink} strokeWidth="1.4" />
              <path d={WIN} fill="none" stroke="#fff" strokeWidth="7" />
              {/* Nuage du nom */}
              <Cloud fill={p.ink} stroke={p.ink} w={4} />
              <Cloud fill={p.lace} />
              <path d="M40 270 Q110 278 180 270" fill="none" stroke={p.accLight} strokeWidth="3" strokeLinecap="round" />
              {/* Coeurs de rareté */}
              {Array.from({ length: n }, (_, i) => (
                <path key={i} d={HEART} transform={`translate(${110 + (i - (n - 1) / 2) * 15} 293) scale(1.25)`} fill={p.heart} stroke={p.ink} strokeWidth="0.8" />
              ))}
              {/* Pastille du rang et bulle de rareté */}
              <circle cx="31" cy="31" r="18" fill="#fff" stroke={p.ink} strokeWidth="1.2" />
              <circle cx="31" cy="31" r="14.5" fill={p.accLight} stroke={p.acc} strokeWidth="1.4" strokeDasharray="2.2 2.2" />
              <circle cx="189" cy="31" r="18" fill={p.acc} stroke="#fff" strokeWidth="2.4" />
              <circle cx="189" cy="31" r="20" fill="none" stroke={p.ink} strokeWidth="1" />
              <ellipse cx="183" cy="23" rx="5" ry="3" fill="#fff" opacity="0.6" transform="rotate(-30 183 23)" />
            </symbol>
          </g>
        );
      })}
      <linearGradient id="mi-rainbow" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ff8fb8"], [0.2, "#ffd36b"], [0.4, "#b8f5a0"], [0.6, "#8fe3ff"], [0.8, "#c9a6ff"], [1, "#ff8fb8"]]} />
      </linearGradient>
      <Mat id="mi-gold" s={[[0, "#c88a1a"], [0.35, "#fff1a8"], [0.6, "#f2b93a"], [1, "#a8680e"]]} />
    </>
  );
}

const EAR = "M52 46 C54 30 58 20 64 14 C72 18 84 28 94 40 Z";
const EAR_IN = "M61 40 C62 31 64 25 66 21 C71 25 78 31 84 38 Z";
const SPARKS: [number, number, number][] = [
  [16, 64, 1.2],
  [205, 92, 1],
  [13, 150, 0.9],
  [207, 186, 1.3],
  [110, 14, 1.1],
  [18, 222, 1],
  [203, 226, 0.9],
];

/** `day` : carte d'evenement (la pastille montre le jour au lieu de la rarete) */
export function Mignon({ card, day }: { card: CardT; day?: number }) {
  const { tier, label, icon } = tierInfo(card);
  const p = PAL[tier];
  const style = { "--fr-mask": MI_MASK, "--mi-ink": p.ink, "--mi-acc": p.acc } as CSSProperties;
  return (
    <div className="sk sk-mignon" data-tier={tier} style={style}>
      <Win x={24} y={40} w={172} h={178} r={30} className="mi-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        {icon && <div className="ic-rays" />}
        <i className="mi-blush" />
      </Win>
      <Layer>
        <use href={`#mi-${tier}`} />
      </Layer>
      <Layer className="mi-live">
        {icon && <path className="mi-rainbow" d={WIN} fill="none" stroke="url(#mi-rainbow)" strokeWidth="4.5" />}
        {/* Oreilles de chat */}
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
            <g className={`mi-ear ${flip ? "r" : "l"}`}>
              <path d={EAR} fill={p.lace} stroke={p.ink} strokeWidth="1.6" strokeLinejoin="round" />
              <path d={EAR_IN} fill={p.acc} opacity="0.75" />
            </g>
          </g>
        ))}
        {/* Noeud */}
        <g className="mi-bow">
          <path d="M106 228 L97 243 L103 241 L105 247 L109 230 Z M114 228 L123 243 L117 241 L115 247 L111 230 Z" fill={p.acc} stroke={p.ink} strokeWidth="1" strokeLinejoin="round" />
          <path d="M110 224 C96 210 82 214 85 225 C83 236 96 239 110 224 Z M110 224 C124 210 138 214 135 225 C137 236 124 239 110 224 Z" fill={p.acc} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M92 220 C96 218 101 219 104 222 M128 220 C124 218 119 219 116 222" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          <rect x="104.5" y="218.5" width="11" height="11" rx="4" fill={p.acc} stroke={p.ink} strokeWidth="1.2" />
        </g>
        {icon && (
          <path d="M19 18 L23 8 L28 14 L31 5 L34 14 L39 8 L43 18 Z" fill="url(#mi-gold)" stroke={p.ink} strokeWidth="0.8" strokeLinejoin="round" />
        )}
        {/* Paillettes */}
        {SPARKS.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path className="mi-spark" style={{ "--i": i } as CSSProperties} d={SPARKLE} fill="#fff" stroke={p.acc} strokeWidth="0.6" />
          </g>
        ))}
        {/* Coeurs qui montent le long des bords */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i % 2 ? 210 : 10} 270)`}>
            <path className="mi-float" style={{ "--i": i } as CSSProperties} d={HEART} fill={p.heart} opacity="0" />
          </g>
        ))}
      </Layer>
      <div className="mi-rank" title={icon ? "Top 100 AniList" : "Rang de favori AniList au moment du drop"}>
        {card.rank ? (
          <>
            <small>{icon ? "TOP" : "N°"}</small>
            {card.rank}
          </>
        ) : (
          "5k+"
        )}
      </div>
      <div className="mi-tier" title={day ? `Jour ${day} sur 7` : label}>
        {day ? `J${day}` : tier === "MYTH" ? "MY" : tier}
      </div>
      <div className="mi-name fr-line" style={{ fontSize: fit(card.name, 1.3, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="mi-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const MI_MASK = frameMask(WIN);
