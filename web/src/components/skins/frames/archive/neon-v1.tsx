import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import "./neon-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Neon » (id neon), refaite le 2026-12-12.
// Avis : 2/5 et 2/5 (« un melange entre deux styles, futuriste et affiche de
// criminel, et encore le rectangle en dessous pour le blase »). Il ne reste que
// le neon : des tubes de verre, leurs attaches, leurs cables et leur lumiere.
// Theme : une ruelle d'enseignes a Tokyo, une nuit de pluie. Emotion : la ville
// qui s'allume quand on sort le soir.
//   - tout le tour : deux tubes, rose et cyan, qui courent le long des bords ;
//   - haut droite : enseigne ronde (le rang) ; haut gauche : etoile filante ;
//   - gauche : enseigne verticale ネオン ; droite : eclair et fleches ;
//   - bas : le nom en tube de neon, et son reflet dans la rue mouillee.
// Animation : a l'apparition les enseignes s'allument l'une apres l'autre ;
// ensuite les fleches defilent, les halos respirent, la pluie ride le reflet.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const PINK = "#ff2d95";
const CYAN = "#1fe0ff";
const GOLD = "#ffc52e";

/** Deux tubes paralleles ; ils contournent l'enseigne ronde en haut a droite */
const OUTER = "M7 236 V30 A23 23 0 0 1 30 7 H146 C154 7 156 12 157 19 A35 35 0 0 0 201 63 C208 61 213 64 213 72 V236";
const INNER = "M13.5 226 V33 A19.5 19.5 0 0 1 33 13.5 H142 C148 13.5 150 17 151 23 A41.5 41.5 0 0 0 200 70 C204 69 206.5 71 206.5 75 V226";
const BOLT = "M203 112 L187 146 H199 L190 178 L211 138 H198.6 L209 112 Z";
const STAR = starPts(37, 37, 5, 12.5, 5.4);
const TRAILS = "M53 33 Q84 24 122 27 M54 39.5 Q78 33 104 35 M51 46 Q68 41 86 43";
const ARROWS = [0, 1, 2].map((i) => `M193 ${190 + i * 11} L200 ${196.5 + i * 11} L207 ${190 + i * 11}`);

/** Tube allume : halo large, couleur saturee, gaz blanc au centre */
function Tube({ d, c, w = 2.4, points }: { d?: string; c: string; w?: number; points?: string }) {
  const layers: [string, number, number][] = [
    [c, w * 6.4, 0.1],
    [c, w * 3.8, 0.2],
    [c, w * 2, 0.55],
    [c, w, 1],
    ["#fff", w * 0.42, 0.95],
  ];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {layers.map(([s, sw, o], i) => (points ? <polygon key={i} points={points} stroke={s} strokeWidth={sw} opacity={o} /> : <path key={i} d={d} stroke={s} strokeWidth={sw} opacity={o} />))}
    </g>
  );
}
/** Attaches de metal et bouts noircis des tubes */
const CLIPS = [[7, 60], [7, 210], [13.5, 214], [60, 7], [122, 7], [90, 13.5], [213, 92], [213, 222], [206.5, 180], [13.5, 52]];
const ENDS = [[7, 236], [213, 236], [13.5, 226], [206.5, 226]];

export function NeonVilleDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ne-metal" x1="0" y1="0" x2="1" y2="0.4">
        <Stops s={[[0, "#8a93a8"], [0.3, "#3a4052"], [0.6, "#14161f"], [1, "#4b5368"]]} />
      </linearGradient>
      <linearGradient id="ne-board" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#2a2240"], [0.5, "#0e0b1c"], [1, "#1b1430"]]} />
      </linearGradient>
      <symbol id="ne-out" viewBox="0 0 220 307">
        <Tube d={OUTER} c={PINK} w={2.7} />
      </symbol>
      <symbol id="ne-in" viewBox="0 0 220 307">
        <Tube d={INNER} c={CYAN} w={2} />
      </symbol>
      {/* Tout ce qui n'eclaire pas : supports, cables, caissons */}
      <symbol id="ne-hard" viewBox="0 0 220 307">
        <g fill="none" stroke="#05040c" strokeWidth="1.6">
          <path d="M7 240 C6 252 -2 252 -4 262 M13.5 230 C12 246 2 250 -4 254 M213 240 C214 252 222 252 224 262 M206.5 230 C208 246 218 250 224 254" />
          <path d="M16 76 V64 M16 206 V216 M184 -4 V8 M188 -4 V8" />
        </g>
        {/* Enseigne verticale */}
        <rect x="1.5" y="78" width="27" height="122" rx="4" fill="#000" opacity="0.5" transform="translate(1.6 2.4)" />
        <rect x="1.5" y="78" width="27" height="122" rx="4" fill="url(#ne-board)" stroke="url(#ne-metal)" strokeWidth="1.6" />
        {[[5, 82], [25, 82], [5, 196], [25, 196]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="0.9" fill="#b9c2d6" />
        ))}
        {/* Enseigne ronde */}
        <circle cx="187.6" cy="35.6" r="24" fill="#000" opacity="0.5" />
        <circle cx="186" cy="33" r="24" fill="url(#ne-board)" stroke="url(#ne-metal)" strokeWidth="1.8" />
      </symbol>
      <symbol id="ne-clips" viewBox="0 0 220 307">
        {CLIPS.map(([x, y]) => {
          const flat = y < 20;
          return <rect key={`${x}${y}`} x={flat ? x - 1.3 : x - 3} y={flat ? y - 3 : y - 1.3} width={flat ? 2.6 : 6} height={flat ? 6 : 2.6} rx="0.8" fill="url(#ne-metal)" stroke="#05040c" strokeWidth="0.4" />;
        })}
        {ENDS.map(([x, y]) => (
          <rect key={`${x}${y}`} x={x - 2.2} y={y - 3} width="4.4" height="8" rx="1.4" fill="#0b0a14" stroke="#6a7288" strokeWidth="0.5" />
        ))}
      </symbol>
      <symbol id="ne-ring" viewBox="0 0 220 307">
        <Tube d="M186 13.4 A19.6 19.6 0 1 1 185.9 13.4" c={GOLD} w={2.2} />
      </symbol>
      <symbol id="ne-kana" viewBox="0 0 220 307">
        <Tube d="M8 83 H22 A2.6 2.6 0 0 1 24.6 85.6 V192 A2.6 2.6 0 0 1 22 194.6 H8 A2.6 2.6 0 0 1 5.4 192 V85.6 A2.6 2.6 0 0 1 8 83 Z" c={CYAN} w={1.3} />
        {["ネ", "オ", "ン"].map((k, i) => (
          <g key={k} className="ne-k" fill="none" strokeLinejoin="round" textAnchor="middle">
            {([[PINK, 7, 0.16], [PINK, 3.6, 0.45], [PINK, 1.7, 1], ["#fff", 0.7, 1]] as [string, number, number][]).map(([s, w, o], j) => (
              <text key={j} x="15" y={112.5 + i * 34} stroke={s} strokeWidth={w} opacity={o}>
                {k}
              </text>
            ))}
          </g>
        ))}
      </symbol>
      <symbol id="ne-bolt" viewBox="0 0 220 307">
        <Tube d={BOLT} c={GOLD} w={2} />
      </symbol>
      <symbol id="ne-star" viewBox="0 0 220 307">
        <Tube points={STAR} c={GOLD} w={2} />
        <Tube d={TRAILS} c={PINK} w={1.6} />
      </symbol>
    </>
  );
}

const SIGNS: [string, number][] = [["ne-out", 0.1], ["ne-in", 0.45], ["ne-kana", 0.75], ["ne-star", 1], ["ne-bolt", 1.15], ["ne-ring", 1.3]];

export function NeonVille({ card }: P) {
  return (
    <div className="sk sk-ne">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ne-dark" />
      <i className="ne-cast" />
      <i className="ne-street" />
      {SIGNS.map(([id, t]) => (
        <Layer key={id}>
          {id === "ne-kana" && <use href="#ne-hard" />}
          <g className="ne-strike" style={{ "--t": `${t}s` } as CSSProperties}>
            <use href={`#${id}`} />
          </g>
        </Layer>
      ))}
      {ARROWS.map((d, i) => (
        <Layer key={i} className="ne-arrow">
          <Tube d={d} c={CYAN} w={2} />
        </Layer>
      ))}
      <Layer>
        <use href="#ne-clips" />
      </Layer>
      <b className="ne-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.45, 4, 0.98) }}>
        {rankTxt(card.rank)}
      </b>
      <div className="ne-name" style={{ fontSize: fit(card.name, 2.9, 11.5, 1.5) }}>
        <span>{card.name}</span>
        <span aria-hidden>{card.name}</span>
      </div>
      <div className="ne-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
