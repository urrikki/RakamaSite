import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./tapis-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tapis rouge » (id wanted), version du 2026-12-13. Remplace les
// Pirates, la Pose longue et le Sablier (jamais plus de 2).
// La phrase : le perso arrive sur le tapis rouge, mitraille par les flashs des
// photographes.
// Construction B : une lumiere (les flashs blancs, qui eclairent le perso d'un
// coup) et un motif fin d'une seule famille qui part du bord du bas : la
// rangee d'appareils photo leves des photographes, en ombres, chacun avec son
// flash. Le visage reste clair.
// Le nom est la legende de la photo de presse, en haut a gauche ; le rang est
// le numero de la photo ; le jour, la date de la ceremonie.
// Animation : les flashs partent en rafales, chacun depuis son appareil, et
// l'image blanchit a chaque coup. A la souris, c'est la frenesie.
// Squelette : la foule en bas, la legende en haut, rien sur les cotes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Appareils leves : position, taille, angle, retard du flash */
const CAMS: [number, number, number, number, number][] = [
  [8, 292, 2.1, -16, 0.2],
  [58, 304, 1.8, 6, 1.7],
  [110, 290, 2.2, -4, 3.1],
  [162, 302, 1.85, 10, 0.9],
  [214, 288, 2.15, 16, 2.4],
  [36, 318, 1.6, -4, 3.8],
  [188, 320, 1.6, 4, 1.2],
];
/** Deuxieme rang, plus loin : plus petits, plus sombres */
const BACK: [number, number, number, number][] = [
  [30, 270, 1.15, -8],
  [84, 266, 1.05, 6],
  [136, 268, 1.1, -4],
  [190, 266, 1.05, 10],
  [-4, 262, 1, 12],
  [222, 260, 1.05, -10],
];
/** Ou est la tete du flash de chaque appareil (dans le repere de la carte) */
const flashAt = ([x, y, s, a]: (typeof CAMS)[number]) => {
  const r = (a * Math.PI) / 180;
  return [x + Math.sin(r) * 16 * s, y - Math.cos(r) * 16 * s] as const;
};

export function TapisDefs(): ReactElement {
  return (
    <symbol id="tr-cam" viewBox="-20 -20 40 60" overflow="visible">
      {/* Bras et mains qui tiennent l'appareil */}
      <path d="M-12 4 C-14 18 -16 30 -18 40 L-6 40 C-6 30 -5 18 -4 8 Z M12 4 C14 18 15 30 16 40 L4 40 C5 30 5 18 4 8 Z" fill="#08070c" />
      {/* Le flash cobra au-dessus */}
      <rect x="-5" y="-19" width="10" height="6" rx="1" fill="#141320" stroke="#6a6890" strokeWidth="0.6" />
      <rect x="-4" y="-18.2" width="8" height="2.6" rx="0.6" fill="#e9e6f4" opacity="0.85" />
      <rect x="-2" y="-13" width="4" height="4" fill="#0d0c14" />
      {/* Le boitier */}
      <path d="M-15 -8 H-7 L-5 -11 H5 L7 -8 H15 Q17 -8 17 -6 V8 Q17 10 15 10 H-15 Q-17 10 -17 8 V-6 Q-17 -8 -15 -8 Z" fill="#0f0e16" stroke="#615f84" strokeWidth="0.7" />
      {/* L'objectif */}
      <circle cx="0" cy="1.6" r="8.4" fill="#16151f" stroke="#76749c" strokeWidth="0.8" />
      <circle cx="0" cy="1.6" r="7" fill="none" stroke="#5a5880" strokeWidth="0.4" strokeDasharray="0.8 0.8" />
      <circle cx="0" cy="1.6" r="5.6" fill="#05050a" stroke="#2a2840" strokeWidth="0.6" />
      <circle cx="0" cy="1.6" r="3.2" fill="none" stroke="#24223a" strokeWidth="0.4" />
      <rect x="-14" y="-6.4" width="4" height="2" rx="0.5" fill="#24223a" />
      <circle cx="9" cy="-9.6" r="1" fill="#24223a" />
      <path d="M-17 -2 C-21 2 -21 8 -18 12 M17 -2 C21 2 21 8 18 12" fill="none" stroke="#1d1c2a" strokeWidth="1.2" />
      <circle cx="-1.8" cy="-0.4" r="1.4" fill="#9a98c0" opacity="0.6" />
      <circle cx="11.6" cy="-4.4" r="1.2" fill="#c8202f" />
    </symbol>
  );
}

export function Tapis({ card, day }: P) {
  const rank = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-tr">
      <Win x={0} y={0} w={220} h={307} className="tr-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Lumiere chaude du tapis rouge, le bas plonge dans la foule */}
      <i className="tr-warm" />
      {/* Chaque rafale blanchit l'image */}
      <i className="tr-pop" />

      {/* La rangee des photographes */}
      <Layer className="tr-pit tr-back">
        {BACK.map(([x, y, s, a], i) => (
          <use key={i} href="#tr-cam" x="-20" y="-20" width="40" height="60" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />
        ))}
      </Layer>
      <Layer className="tr-pit">
        {CAMS.map(([x, y, s, a], i) => (
          <use key={i} href="#tr-cam" x="-20" y="-20" width="40" height="60" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />
        ))}
      </Layer>
      {CAMS.map((c, i) => {
        const [fx, fy] = flashAt(c);
        return (
          <i key={i} className="tr-flash" style={{ left: `${f2(fx / 2.2)}%`, top: `${f2(fy / 3.07)}%`, "--d": `${c[4]}s` } as CSSProperties} />
        );
      })}

      {/* La legende de la photo de presse */}
      <div className="tr-caption">
        <div className="tr-name fr-line" style={{ fontSize: fit(card.name, 1.6, 12, 1) }}>
          {card.name}
        </div>
        <div className="tr-line fr-line">arrive au gala Rakama · {card.anime || "—"}</div>
        <div className="tr-credit">
          Cannes, jour {day} · photo n° {rank}
        </div>
      </div>
    </div>
  );
}
