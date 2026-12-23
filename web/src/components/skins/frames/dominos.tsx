import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./dominos.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Chute de dominos » (id annees-folles), 2026-12-23. Remplace K.O.
// (ecran de jeu pose sur une image intacte).
// Phrase : une armee de dominos debout sur un parquet ; le premier tombe, la
// vague passe, et chaque domino couche montre un morceau du perso.
// Planche de tendance : ivoire, points noirs, clou de laiton, parquet sombre,
// lampe basse, cliquetis, vague, serpentin, patience, laque noire, filet d'or.
// Le nom est le dernier domino, le plus grand, en laque noire ; ses points
// disent le jour.
// Dominos, parquet et laque : vrais rendus 3D (src/assets/cartes, domino-*.webp).
// Boucle de 16 s : vue rasante, la vague, vue du dessus, puis tout se releve.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const COLS = 8;
const ROWS = 6;
/** dominos tombes au bord de la carte : x, y, angle, points */
const RESTES: [number, number, number, number][] = [
  [-0.4, 19.9, -24, 5],
  [1.6, 26.6, 68, 4],
  [18.9, 19.6, 19, 3],
  [16.9, 26.9, -77, 5],
  [19.5, -1.2, -33, 6],
  [-0.6, -1.4, 28, 3],
];
const TW = 22 / COLS;
const TH = 30.7 / ROWS;
/** points du jour dans un carre de 0 a 2 */
const PTS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
  7: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [2, 2]],
};

export function Dominos({ card, day, seed }: P) {
  const img = <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="sk sk-fu">
      <div className="fu-cam">
        <div className="fu-sol" />
        <Win x={0} y={0} w={220} h={307} className="fu-plein">
          {img}
        </Win>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const d = r * 0.27 + Math.abs(c - 3.5 + (r % 2 ? 0.8 : -0.8)) * 0.07;
          return (
            <div key={i} className="fu-piece" style={{ left: `${c * TW}em`, top: `${r * TH}em`, "--d": `${d.toFixed(2)}s`, "--x": `${-c * TW}em`, "--y": `${-r * TH}em`, "--n": (seed + i * 5 + r) % 7 } as CSSProperties}>
              <div className="fu-face">{img}</div>
              <i className="fu-dos" />
              <i className="fu-tranche" />
            </div>
          );
        })}
        {RESTES.map(([x, y, a, n], i) => (
          <i key={i} className="fu-reste" style={{ left: `${x}em`, top: `${y}em`, rotate: `${a}deg`, "--n": n, animationDelay: `${i * 0.13}s` } as CSSProperties} />
        ))}
        <div className="fu-nom">
          <svg viewBox="-0.5 -0.5 3 3" aria-hidden>
            {(PTS[day] ?? PTS[1]).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="0.3" />
            ))}
          </svg>
          <div>
            <b className="fr-line" style={{ fontSize: fit(card.name, 1.95, 13, 1.02) }}>
              {card.name}
            </b>
            <span>
              <i className="fr-line">{card.anime || "—"}</i>
              <em>{rankTxt(card.rank)}</em>
            </span>
          </div>
        </div>
      </div>
      <i className="fu-lampe" />
    </div>
  );
}
