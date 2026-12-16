import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./invocation-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Invocation » (id hublot), version du 2026-12-14. Remplace Concert
// (1/1) : toute la famille musique est bannie.
// La phrase : le perso vient d'etre invoque, debout dans le cercle magique.
// Construction A, modele copie : la scene d'invocation des anime de fantasy.
// Ses codes : le grand cercle magique au sol, vu en perspective, fait de
// plusieurs anneaux de runes qui tournent en sens contraires, d'un hexagramme
// et de petits cercles ; les deux colonnes de lumiere qui montent du cercle ;
// la lumiere doree qui eclaire le perso par en dessous ; les eclats de runes
// qui s'envolent.
// Image intacte : le cercle est au sol, en bas ; la lumiere s'ajoute a
// l'image, les colonnes longent les bords.
// Le nom est celui qu'on appelle ; le rang, son rang ; le jour, le cercle.
// Animation : a l'apparition, le cercle se trace anneau par anneau puis
// s'allume, les colonnes montent, le nom apparait. En boucle, les anneaux
// tournent et les eclats montent. A la souris, le cercle s'emballe et la
// lumiere eclate.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une rune : deux ou trois traits tires au hasard dans une case de 6 x 8 */
const rune = (r: () => number) => {
  const p = () => `${f2(r() * 6 - 3)} ${f2(r() * 8 - 4)}`;
  return `M${p()} L${p()}${r() < 0.6 ? ` M${p()} L${p()}` : ""}${r() < 0.4 ? ` L${p()}` : ""}`;
};

/** Anneau de runes : n runes posees sur le cercle de rayon rad, tournees vers le centre */
const runeRing = (seed: number, n: number, rad: number) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360;
    return { a, d: rune(r), rad };
  });
};
const OUTER = runeRing(11, 32, 91);
const MIDDLE = runeRing(23, 20, 62);

const tri = (rad: number, rot: number) =>
  [0, 1, 2].map((i) => {
    const a = ((rot + i * 120) * Math.PI) / 180;
    return `${i ? "L" : "M"}${f2(Math.cos(a) * rad)} ${f2(Math.sin(a) * rad)}`;
  }).join(" ") + " Z";
const HEXAGRAM = `${tri(70, -90)} ${tri(70, 90)}`;
const SMALL = Array.from({ length: 6 }, (_, i) => {
  const a = ((i * 60 - 90) * Math.PI) / 180;
  return { x: f2(Math.cos(a) * 70), y: f2(Math.sin(a) * 70) };
});

/** Eclats qui s'envolent du cercle */
const SHARDS = (() => {
  const r = rng(505);
  return Array.from({ length: 22 }, () => ({ x: 8 + r() * 84, s: 0.25 + r() * 0.35, w: r() * 5, d: 3 + r() * 3, dx: (r() - 0.5) * 2 }));
})();

export function InvocationDefs(): ReactElement {
  return <></>;
}

export function Invocation({ card, day }: P) {
  return (
    <div className="sk sk-iv">
      <Win x={0} y={0} w={220} h={307} className="iv-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="iv-shade" />
      <i className="iv-uplight" />
      <i className="iv-pillars" />

      <div className="iv-floor" aria-hidden>
        <svg className="iv-circle" viewBox="-100 -100 200 200">
          <g className="iv-outer">
            <circle className="iv-line iv-l1" r="97" />
            <circle className="iv-line iv-l2" r="85" />
            {OUTER.map((u, i) => (
              <path key={i} className="iv-rune" d={u.d} transform={`rotate(${f2(u.a)}) translate(0 -${u.rad})`} />
            ))}
          </g>
          <g className="iv-inner">
            <circle className="iv-line iv-l3" r="70" />
            <path className="iv-line iv-l4" d={HEXAGRAM} />
            {SMALL.map((s, i) => (
              <circle key={i} className="iv-line iv-l5" cx={s.x} cy={s.y} r="7" />
            ))}
          </g>
          <g className="iv-mid">
            {MIDDLE.map((u, i) => (
              <path key={i} className="iv-rune" d={u.d} transform={`rotate(${f2(u.a)}) translate(0 -${u.rad}) scale(0.8)`} />
            ))}
            <circle className="iv-line iv-l6" r="40" />
            <circle className="iv-line iv-l7" r="34" />
          </g>
        </svg>
      </div>

      {[0, 1].map((k) => (
        <svg key={k} className={`iv-seal iv-seal${k}`} viewBox="-50 -50 100 100" aria-hidden>
          <circle r="46" />
          <circle r="38" />
          <path d={tri(36, k ? 90 : -90)} />
          <circle r="14" />
          {OUTER.filter((_, i) => i % 3 === k).map((u, i) => (
            <path key={i} className="iv-sr" d={u.d} transform={`rotate(${f2(u.a)}) translate(0 -42) scale(0.7)`} />
          ))}
        </svg>
      ))}

      <div className="iv-shards" aria-hidden>
        {SHARDS.map((s, i) => (
          <i key={i} style={{ left: `${f2(s.x)}%`, width: `${f2(s.s)}em`, height: `${f2(s.s)}em`, animationDelay: `${f2(s.w)}s`, animationDuration: `${f2(s.d)}s`, "--dx": `${f2(s.dx)}em` } as CSSProperties} />
        ))}
      </div>

      <div className="iv-top">
        Cercle du {day}
        <sup>e</sup> jour · Rang {rankTxt(card.rank)}
      </div>

      <div className="iv-call">
        <div className="iv-say">Réponds à mon appel</div>
        <div className="iv-name" style={{ fontSize: fit(card.name, 2.5, 10, 1.25) }}>
          {card.name}
        </div>
        <div className="iv-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
