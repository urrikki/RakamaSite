import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import { doux } from "./scene";
import "./tournesols.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tournesols » (id carte-a-jouer), 2026-12-27. Remplace Machine a
// pinces (« aucun interet »).
// Phrase : fin d'apres-midi d'ete, on traverse un champ de tournesols plus haut
// que nous ; les fleurs s'ecartent, le perso est la, et tout le champ se tourne
// vers lui.
// Planche de tendance : jaune d'or, brun des graines, vert sombre des feuilles,
// lumiere rasante, pollen, affiche de vacances, lettres rondes.
// Carte tenue d'abord : elle doit se reconnaitre sans l'animation. Fleurs en
// volume (petales et coeur sur deux plans : ils glissent avec la souris).
// Jour = rangee de sept tournesols, ouverts jusqu'au jour en cours.
// Fleurs, feuilles et champ : vrais rendus 3D (tournesol.glsl, champ.glsl). Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** centre x, y, taille, fleur (0 ou 1), angle */
const FLEURS: [number, number, number, 0 | 1, number][] = [
  [21.8, 5.4, 7.4, 1, 12],
  [-0.6, 20.2, 7.4, 0, -20],
  [22.6, 19.6, 6.4, 0, 40],
  [4.6, 22.8, 5.4, 1, 65],
  [17.6, 22, 7.2, 1, -35],
  [-0.8, 24, 6, 1, 100],
  [22.4, 25.4, 6.4, 0, 150],
  [-0.6, 29.4, 4.6, 0, 10],
];
/** pied x, y, taille, angle, feuille (3 claire, 4 sombre) */
const FEUILLES: [number, number, number, number, 3 | 4][] = [
  [22.4, 13.4, 5, -30, 4],
  [-0.6, 27, 8, 14, 4],
  [22, 28, 8, -14, 4],
  [6, 30, 9, -14, 3],
  [15.5, 30.5, 9.5, 16, 3],
  [11, 32, 9, 4, 4],
  [1.5, 33, 9, -30, 3],
  [20.5, 33.5, 9, 34, 3],
];
/** fleurs traversees : x, y, taille, profondeur, planche */
const PASSAGE: [number, number, number, number, number][] = [
  [4, 20, 9, 64, 0],
  [18, 23, 9, 60, 1],
  [11, 28, 8, 55, 1],
  [-2, 14, 9, 50, 1],
  [24, 15, 9, 46, 0],
  [8, 24, 8, 41, 0],
  [15, 21, 8, 36, 1],
  [2, 25, 9, 31, 3],
  [20, 24, 8, 27, 0],
  [10.5, 19, 9, 33, 1],
];

const TOUR = 16;
const LOIN = 76;
/** recul de la camera (em) a l'instant t (s) */
const recul = (t: number) => (t < 4.8 ? LOIN * (1 - doux(Math.max(0, t - 0.2) / 4.6)) : t < 13.6 ? 0 : LOIN * doux(Math.min(1, (t - 13.6) / 2.2)));
const T = [0, 0.2, ...Array.from({ length: 23 }, (_, i) => 0.4 + i * 0.2), 13.6, ...Array.from({ length: 11 }, (_, i) => 13.8 + i * 0.2), 16];
const pc = (t: number) => `${((t / TOUR) * 100).toFixed(3)}%`;
/** une fleur sort de la brume, puis s'efface juste avant de toucher l'oeil */
const vue = (z: number) => Math.max(0, Math.min(1, (27 - z) / 9, (z + 46) / 12));
const CLES = [
  `@keyframes uk-marche { ${T.map((t) => `${pc(t)} { transform: translateZ(${(-recul(t)).toFixed(2)}em); }`).join(" ")} }`,
  ...PASSAGE.map(([, , , z], i) => `@keyframes uk-p${i} { ${T.map((t) => `${pc(t)} { opacity: ${vue(z - recul(t)).toFixed(3)}; }`).join(" ")} }`),
].join("\n");

export function TournesolsDefs() {
  return <style>{CLES}</style>;
}

const pose = (x: number, y: number, s: number): CSSProperties => ({ left: `${x - s / 2}em`, top: `${y - s / 2}em`, width: `${s}em`, height: `${s}em` });

export function Tournesols({ card, day }: P) {
  return (
    <div className="sk sk-uk">
      <Win x={0} y={0} w={220} h={307} className="uk-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="uk-or" />
      <i className="uk-ciel" />
      <i className="uk-soleil" />
      <div className="uk-oeil">
        <div className="uk-champ">
          <i className="uk-tige" />
          {FEUILLES.map(([x, y, s, a, k], i) => (
            <i key={i} className="uk-feuille" style={{ left: `${x - s / 2}em`, top: `${y - s}em`, width: `${s}em`, height: `${s}em`, rotate: `${a}deg`, backgroundPositionX: `${k * 25}%` }} />
          ))}
          <i className="uk-sol" />
          {FLEURS.map(([x, y, s, k, a], i) => (
            <div key={i} className="uk-fleur" style={{ ...pose(x, y, s), animationDelay: `${i * 0.16}s` }}>
              <i style={{ rotate: `${a}deg`, backgroundPositionX: `${k * 25}%` }} />
              <i className="uk-coeur" style={{ rotate: `${a}deg` }} />
            </div>
          ))}
          {PASSAGE.map(([x, y, s, z, k], i) => (
            <i key={i} className="uk-passe" style={{ ...pose(x, y, s), transform: `translateZ(${z}em) rotate(${i * 47}deg)`, backgroundPositionX: `${k * 25}%`, animationName: `uk-p${i}` }} />
          ))}
        </div>
      </div>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className="uk-pollen" style={{ left: `${(i * 37) % 100}%`, top: `${20 + ((i * 53) % 60)}%`, animationDuration: `${6 + (i % 4)}s`, animationDelay: `${-i * 1.3}s` }} />
      ))}
      <div className="uk-nom">
        <b className="fr-line" style={{ fontSize: fit(card.name, 2.5, 11, 1.2) }}>
          {card.name}
        </b>
        <span className="fr-line">
          <em>{rankTxt(card.rank)}</em> {card.anime || "—"}
        </span>
        <small>
          {Array.from({ length: 7 }, (_, i) => (
            <u key={i} data-on={i < day ? "" : undefined} style={{ rotate: `${i * 31}deg` }} />
          ))}
        </small>
      </div>
    </div>
  );
}
