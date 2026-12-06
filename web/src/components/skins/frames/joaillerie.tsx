import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, starPts } from "./kit";
import "./joaillerie.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Joaillerie » (id kintsugi) : un ecrin de haute joaillerie.
// Velours noir, cadre de filigrane d'or en ovale, pierres taillees
// serties a griffes tout autour, pavage de petits diamants, pendentif.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Fenetre ovale (medaillon) */
const WIN = "M110 36 C160 36 194 82 194 132 C194 186 160 226 110 226 C60 226 26 186 26 132 C26 82 60 36 110 36 Z";

/** Pierres serties autour de l'ovale */
const GEMS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
  return { x: 110 + 94 * Math.cos(a), y: 131 + 104 * Math.sin(a), k: i % 4 };
});
const GEM_FILL = ["url(#jo-diamond)", "url(#jo-emerald)", "url(#jo-diamond)", "url(#jo-sapphire)"];

/** Filigrane : volutes en S entre les pierres */
function Scroll({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      d="M-8 0 C-8 -5 -2 -6 0 -2 C2 2 8 1 8 -4 M-8 0 C-9 3 -6 5 -4 3 M8 -4 C9 -7 6 -8 5 -6"
      transform={`translate(${x} ${y}) rotate(${r})`}
      fill="none"
      stroke="url(#jo-gold)"
      strokeWidth="1"
      strokeLinecap="round"
    />
  );
}

export function JoaillerieDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jo-velvet" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "#2a2232"], [0.7, "#120e16"], [1, "#050407"]]} />
      </radialGradient>
      <Mat id="jo-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <radialGradient id="jo-diamond" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#ffffff"], [0.4, "#dff2ff"], [0.8, "#8ab0d0"], [1, "#4a6a8a"]]} />
      </radialGradient>
      <radialGradient id="jo-emerald" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#c8ffe0"], [0.4, "#1ab06a"], [1, "#04381e"]]} />
      </radialGradient>
      <radialGradient id="jo-sapphire" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#cfe4ff"], [0.4, "#2a5ad6"], [1, "#0a1a5a"]]} />
      </radialGradient>
      <clipPath id="jo-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="jo-case" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#jo-velvet)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Monture ovale en or : double jonc */}
        <InnerShadow d={WIN} clip="jo-clip" />
        <path d={WIN} fill="none" stroke="url(#jo-gold)" strokeWidth="4" />
        <path d={WIN} fill="none" stroke="#3a2600" strokeWidth="0.6" />
        <ellipse cx="110" cy="131" rx="94" ry="104" fill="none" stroke="url(#jo-gold)" strokeWidth="1.2" />
        {GEMS.map((_g, i) => (
          <Scroll key={`s${i}`} x={110 + 94 * Math.cos(((i + 0.5) / 16) * Math.PI * 2 - Math.PI / 2)} y={131 + 104 * Math.sin(((i + 0.5) / 16) * Math.PI * 2 - Math.PI / 2)} r={((i + 0.5) / 16) * 360} />
        ))}
        {/* Pierres taillees, griffes */}
        {GEMS.map((g, i) => (
          <g key={i}>
            {[0, 90, 180, 270].map((a) => (
              <circle key={a} cx={g.x + 5.4 * Math.cos((a * Math.PI) / 180 + 0.78)} cy={g.y + 5.4 * Math.sin((a * Math.PI) / 180 + 0.78)} r="1.2" fill="url(#jo-gold)" />
            ))}
            <polygon points={starPts(g.x, g.y, 4, 5.4, 4.4, Math.PI / 4)} fill={GEM_FILL[g.k]} stroke="#3a2600" strokeWidth="0.4" />
            <polygon points={starPts(g.x, g.y, 4, 2.6, 2, Math.PI / 4)} fill="#fff" opacity="0.5" />
          </g>
        ))}
        {/* Pendentif et chaine, plaque gravee */}
        <path d="M110 238 C80 238 62 246 50 260 M110 238 C140 238 158 246 170 260" fill="none" stroke="url(#jo-gold)" strokeWidth="1.2" strokeDasharray="1.6 1" />
        <path d="M40 252 H180 L188 266 L180 280 H40 L32 266 Z" fill="#0c0a10" stroke="url(#jo-gold)" strokeWidth="1.4" />
      </symbol>
    </>
  );
}

export function Joaillerie({ card, day }: P) {
  return (
    <div className="sk sk-joaillerie" style={{ "--fr-mask": JO_MASK } as CSSProperties}>
      <Win x={26} y={36} w={168} h={190} className="jo-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="jo-frame">
        <use href="#jo-case" />
      </Layer>
      <Layer className="jo-sparks">
        {GEMS.map((g, i) => (
          <polygon key={i} className="jo-spark" style={{ "--i": i } as CSSProperties} points={starPts(g.x - 1.4, g.y - 1.6, 4, 5, 0.8)} fill="#fff" />
        ))}
      </Layer>
      <div className="jo-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15) }}>
        {card.name}
      </div>
      <div className="jo-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · pièce {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const JO_MASK = frameMask(WIN);
