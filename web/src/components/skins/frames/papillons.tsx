import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./papillons.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Papillons » (id tarot), 2026-12-27. Remplace Livre pop-up (4/1,
// « j'aime ni l'animation, ni la carte »).
// Phrase : un mur de grands morphos bleus, ailes ouvertes, cache tout ; ils
// s'envolent d'un coup et le perso etait dessous. Quelques-uns restent poses.
// Planche de tendance : bleu electrique, noir velours, poudre d'ailes qui
// brille, nuit de foret tropicale, une touche d'or, lettres epaisses.
// Carte tenue d'abord : grappes de papillons sur les bords, nom enorme, un
// papillon pose dessus. Jour = sept papillons d'or.
// Ailes et corps : vrais rendus 3D (papillon.cjs) ; chaque aile tourne autour du
// corps. Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** x, y, envergure, angle, couleur (0 bleu, 1 turquoise) : ceux qui restent */
const POSES: [number, number, number, number, 0 | 1][] = [
  [2, 2.2, 8.4, -38, 0],
  [8.6, 0.2, 5, 24, 1],
  [-0.2, 8.4, 5, -72, 1],
  [21.6, 1, 6, 48, 0],
  [21.4, 17.4, 6.4, 62, 0],
  [-0.4, 20.2, 6.6, -58, 0],
  [19.6, 21.8, 4.6, 18, 1],
  [21.6, 27.6, 5.6, 100, 0],
];

/** le mur : 6 x 7 papillons en quinconce, qui partent du centre vers les bords */
const MUR = Array.from({ length: 42 }, (_, i) => {
  const c = i % 6;
  const l = Math.floor(i / 6);
  const h = ((i * 137) % 100) / 100;
  const x = c * 4.4 + (l % 2) * 2.2 - 1.1 + (h - 0.5) * 1.4;
  const y = l * 4.9 + 0.4 + (((i * 61) % 100) / 100 - 0.5) * 1.4;
  const dx = x - 11;
  const dy = y - 15;
  const d = Math.hypot(dx, dy) || 1;
  return {
    couleur: i % 5 === 2 ? 1 : 0,
    style: {
      left: `${x.toFixed(2)}em`,
      top: `${y.toFixed(2)}em`,
      "--s": `${(7.6 + h * 1.8).toFixed(2)}em`,
      "--a": `${Math.round((((i * 89) % 100) / 100 - 0.5) * 150)}deg`,
      "--x": `${((dx / d) * 24 + (h - 0.5) * 14).toFixed(1)}em`,
      "--y": `${((dy / d) * 26 - 9).toFixed(1)}em`,
      "--r": `${Math.round((h - 0.5) * 220)}deg`,
      "--d": `${((d / 18) * 0.75).toFixed(2)}s`,
    } as CSSProperties,
  };
});

function Papillon({ couleur }: { couleur: number }) {
  const bg = { backgroundPositionX: `${couleur * 50}%` };
  return (
    <>
      <i className="xj-aile xj-g" style={bg} />
      <i className="xj-aile" style={bg} />
      <i className="xj-corps" />
    </>
  );
}

export function Papillons({ card, day }: P) {
  return (
    <div className="sk sk-xj">
      <Win x={0} y={0} w={220} h={307} className="xj-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="xj-nuit" />
      <div className="xj-nom">
        <span className="fr-line">
          <em>{rankTxt(card.rank)}</em> {card.anime || "—"}
        </span>
        <b className="fr-line" style={{ fontSize: fit(card.name, 3, 10, 1.3) }}>
          {card.name}
        </b>
        <small>
          {Array.from({ length: 7 }, (_, i) => (
            <u key={i} data-on={i < day ? "" : undefined}>
              <i />
              <i />
            </u>
          ))}
        </small>
      </div>
      <i className="xj-noir" />
      {POSES.map(([x, y, s, a, c], i) => (
        <div key={i} className="xj-pap xj-pose" style={{ left: `${x}em`, top: `${y}em`, "--s": `${s}em`, "--a": `${a}deg`, "--b": `${2.6 + (i % 3) * 0.7}s`, "--e": `${-i * 0.9}s` } as CSSProperties}>
          <i className="xj-ombre" />
          <Papillon couleur={c} />
        </div>
      ))}
      {MUR.map((m, i) => (
        <div key={i} className="xj-pap xj-mur" style={m.style}>
          <Papillon couleur={m.couleur} />
        </div>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} className="xj-poudre" style={{ left: `${(i * 41) % 100}%`, top: `${15 + ((i * 59) % 75)}%`, animationDuration: `${5 + (i % 4)}s`, animationDelay: `${-i * 1.1}s` }} />
      ))}
    </div>
  );
}
