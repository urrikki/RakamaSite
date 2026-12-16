import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./train-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Train du soir » (id cahier), version du 2026-12-13. Remplace le
// Mirage, l'Egypte et le reste (jamais plus de 3 chez Sigeir).
// La phrase : le perso est assis dans un train, au soleil couchant ; une gare
// passe, et son nom est sur le panneau du quai.
// Construction B : une lumiere (le soleil bas, orange, qui entre par la
// fenetre, avec un reflet d'objectif) et un motif fin d'une seule famille qui
// part du bord du haut : les poteaux et les fils de la caternaire, en ombres
// chinoises. Leurs ombres balaient l'image au passage. Le visage reste clair.
// Le nom est le panneau de gare a la japonaise (station en grand, numero de
// station dans sa case = le rang, bande de ligne avec la station d'avant et
// celle d'apres). L'anime est la station d'ou il vient.
// Animation : les poteaux defilent, leurs ombres passent ; le panneau arrive,
// le train s'arrete, il repart. A la souris, le train reste a quai.
// Squelette : fils en haut, panneau en bas, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Un poteau de caternaire en treillis, en ombre chinoise : deux montants
 *  relies par des croisillons, une console en treillis, des isolateurs */
const POLE = (() => {
  let d = "M15 -4 H17 V92 H15 Z M25 -4 H27 V92 H25 Z";
  let z = "";
  for (let y = 0; y < 92; y += 8) z += `M16 ${y} L26 ${y + 8} M26 ${y} L16 ${y + 8} M16 ${y} H26 `;
  d += " M-2 9 H60 V11 H-2 Z M-2 19 H44 V21 H-2 Z";
  for (let x = 0; x < 56; x += 7) z += `M${x} 10 L${x + 3.5} 20 L${x + 7} 10 `;
  d += " M40 20 V30 H42 V20 Z M54 10 V24 H56 V10 Z";
  return { d, z };
})();
const INSUL = [0, 1, 2, 3, 4]
  .map((i) => `<ellipse cx='41' cy='${f2(31 + i * 1.6)}' rx='2.4' ry='0.6'/><ellipse cx='55' cy='${f2(25 + i * 1.6)}' rx='2.4' ry='0.6'/>`)
  .join("");

/** Les poteaux en image de fond, repetee le long de la voie (un tous les 15em) */
const POLE_BG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 150 96'><g fill='#1a0c08'><path d='${POLE.d}'/>${INSUL}</g><path d='${POLE.z}' fill='none' stroke='#1a0c08' stroke-width='1'/></svg>`,
)}")`;

/** Poussieres dans le soleil : surtout du cote de la fenetre */
const MOTES = (() => {
  const r = rng(61);
  return Array.from({ length: 60 }, () => ({
    x: r() < 0.5 ? 2 + r() * 20 : 74 + r() * 24,
    y: 8 + r() * 62,
    s: 0.14 + r() * 0.22,
    d: -r() * 9,
    k: 6 + r() * 5,
  }));
})();

export function TrainDefs(): ReactElement {
  return <></>;
}

export function Train({ card, day }: P) {
  const rank = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-tn2">
      <Win x={0} y={0} w={220} h={307} className="tn2-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le soleil bas, par la fenetre */}
      <i className="tn2-tint" />
      <i className="tn2-sun" />
      <i className="tn2-flare" />
      {/* Poussieres qui brillent dans le soleil */}
      {MOTES.map((m, i) => (
        <i
          key={i}
          className="tn2-mote"
          style={{ left: `${f2(m.x)}%`, top: `${f2(m.y)}%`, width: `${f2(m.s)}em`, height: `${f2(m.s)}em`, animationDelay: `${f2(m.d)}s`, animationDuration: `${f2(m.k)}s` } as CSSProperties}
        />
      ))}
      {/* Ombres des poteaux qui balaient l'image */}
      <i className="tn2-shade" />

      {/* Les fils et les poteaux de la caternaire */}
      <Layer className="tn2-wires">
        <path d="M-10 26 Q110 34 230 24" />
        <path d="M-10 31 Q110 38 230 29" />
        <path d="M-10 8 Q110 14 230 6" className="tn2-thin" />
        <path d="M-10 14 Q110 19 230 12" className="tn2-thin" />
        <path d="M-10 26 L-10 31 M15 27.4 L15 32.2 M40 28.6 L40 33.4 M65 29.4 L65 34.2 M90 29.8 L90 34.6 M115 30 L115 34.8 M140 29.6 L140 34.4 M165 28.8 L165 33.4 M190 27.4 L190 32 M215 25.6 L215 30.2" className="tn2-thin" />
        <path d="M-10 44 Q60 50 230 38" className="tn2-thin" />
        <path d="M-10 2 Q120 8 230 0" className="tn2-thin" />
      </Layer>
      <i className="tn2-poles tn2-far" style={{ backgroundImage: POLE_BG }} />
      <i className="tn2-poles" style={{ backgroundImage: POLE_BG }} />

      {/* Le panneau de la gare */}
      <div className="tn2-sign">
        <div className="tn2-board">
          <div className="tn2-num">
            <span>RK</span>
            <b>{rank}</b>
          </div>
          <div className="tn2-name fr-line" style={{ fontSize: fit(card.name, 1.7, 12, 0.95) }}>
            {card.name}
          </div>
          <div className="tn2-sub">ligne du soir · jour {day}</div>
          <div className="tn2-line">
            <span className="tn2-prev fr-line">{card.anime || "—"}</span>
            <span className="tn2-next">Rakama</span>
          </div>
        </div>
        <i className="tn2-bolt" style={{ left: "0.35em", top: "0.35em" }} />
        <i className="tn2-bolt" style={{ right: "0.35em", top: "0.35em" }} />
        <i className="tn2-leg tn2-l" />
        <i className="tn2-leg tn2-r" />
      </div>
    </div>
  );
}
