import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./concert-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Concert » (id hublot), version du 2026-12-14. Remplace Finale
// (Champion, 1/1) et Grand bleu avant elle : theme abandonne.
// La phrase : le perso est l'idole sur scene, et toute la salle brandit sa
// couleur.
// Construction A, modele copie : le concert d'idoles vu depuis la fosse.
// Ses codes : la mer de penlights de la meme couleur, brandies en rythme par
// une foule en ombre chinoise au premier plan ; les faisceaux des projecteurs
// qui balaient ; le titre de la tournee en lettres rondes et lumineuses ; au
// final, les penlights passent toutes a l'orange vif et les canons lancent
// des rubans argentes.
// Image intacte : la foule n'occupe que le bas ; les faisceaux sont de la
// lumiere ajoutee, etroits, partis des coins du haut.
// Le nom est le titre de la tournee ; le rang, la place au classement ; le
// jour, la date de la tournee.
// Animation : a l'apparition, les projecteurs s'allument, le titre saute,
// puis les penlights s'allument de gauche a droite. En boucle, la salle les
// agite en rythme et les faisceaux balaient. A la souris, c'est le final :
// orange vif et pluie de rubans argentes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Bras leves : position, longueur, sens du premier balancement */
const ARMS = (() => {
  const r = rng(316);
  return Array.from({ length: 11 }, (_, i) => ({ x: 5 + i * 9 + (r() - 0.5) * 4, h: 1.7 + r() * 0.9, w: r() * 0.15 }));
})();

/** La foule en ombre chinoise : une tete et des epaules tous les ~12 u */
const CROWD = (() => {
  const r = rng(58);
  let d = "M0 60 V40";
  let x = -4;
  while (x < 224) {
    const w = 17 + r() * 7;
    const top = 10 + r() * 9;
    const hr = 6.2 + r() * 1.6;
    const cx = x + w / 2;
    // epaule gauche, tete ronde, epaule droite
    d += ` L${f2(x)} ${f2(top + 13)} Q${f2(x + 1)} ${f2(top + 8)} ${f2(cx - hr)} ${f2(top + 7)}`;
    d += ` A${f2(hr)} ${f2(hr * 1.15)} 0 1 1 ${f2(cx + hr)} ${f2(top + 7)}`;
    d += ` Q${f2(x + w - 1)} ${f2(top + 8)} ${f2(x + w)} ${f2(top + 13)}`;
    x += w - 1;
  }
  return `${d} L224 60 Z`;
})();

/** Penlights lointaines : trois rangees de points, derriere la foule */
const FAR = (() => {
  const r = rng(271);
  const out: { x: number; y: number; s: number; w: number }[] = [];
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 16 - row * 2; i++) out.push({ x: (i + 0.5 + (r() - 0.5) * 0.6) * (100 / (16 - row * 2)), y: 71 + row * 3.4, s: 0.16 + row * 0.05 + r() * 0.05, w: r() * 1.2 });
  return out;
})();

/** La rampe de projecteurs : deux barres, un treillis, et les lampes au-dessus des faisceaux */
const LAMPS = [3, 23, 77, 97];
const TRUSS = (() => {
  let d = "M0 2 H220 M0 9 H220";
  for (let x = 0; x < 220; x += 7) d += ` M${x} 2 L${x + 3.5} 9 L${x + 7} 2`;
  return d;
})();

/** Rubans argentes du final */
const TAPES = (() => {
  const r = rng(907);
  return Array.from({ length: 16 }, () => ({ x: r() * 100, w: r() * 0.7, d: 1.6 + r() * 1.2, rot: (r() - 0.5) * 80 }));
})();

export function ConcertDefs(): ReactElement {
  return <></>;
}

export function Concert({ card, day }: P) {
  return (
    <div className="sk sk-cz">
      <Win x={0} y={0} w={220} h={307} className="cz-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="cz-shade" />

      <div className="cz-far" aria-hidden>
        {FAR.map((p, i) => (
          <i key={i} style={{ left: `${f2(p.x)}%`, top: `${f2(p.y)}%`, width: `${f2(p.s)}em`, height: `${f2(p.s * 2.4)}em`, animationDelay: `${f2(p.w)}s` } as CSSProperties} />
        ))}
      </div>
      <div className="cz-beams" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>

      <svg className="cz-truss" viewBox="0 0 220 16" preserveAspectRatio="none" aria-hidden>
        <path className="cz-bars" d={TRUSS} />
        {LAMPS.map((p) => (
          <g key={p} transform={`translate(${f2(p * 2.2)} 9)`}>
            <path className="cz-lamp" d="M-4.5 0 H4.5 L3.4 6.5 H-3.4 Z" />
            <ellipse className="cz-bulb" cx="0" cy="6.5" rx="3.2" ry="1.3" />
          </g>
        ))}
      </svg>
      <div className="cz-head">
        <div className="cz-tour">1st LIVE TOUR 2027</div>
        <div className="cz-name" style={{ fontSize: fit(card.name, 2.4, 10, 1.2) }}>
          {card.name}
        </div>
        <div className="cz-date">
          Jour {day} · Tokyo · <span className="fr-line">{card.anime || "—"}</span>
        </div>
      </div>

      <div className="cz-tapes" aria-hidden>
        {TAPES.map((t, i) => (
          <i key={i} style={{ left: `${f2(t.x)}%`, animationDelay: `${f2(t.w)}s`, animationDuration: `${f2(t.d)}s`, "--rot": `${f2(t.rot)}deg` } as CSSProperties} />
        ))}
      </div>

      <div className="cz-arms" aria-hidden>
        {ARMS.map((a, i) => (
          <i key={i} style={{ left: `${f2(a.x)}%`, height: `${f2(a.h)}em`, animationDelay: `${f2(1 + i * 0.05)}s, ${f2(a.w)}s` } as CSSProperties} />
        ))}
      </div>
      <svg className="cz-crowd" viewBox="0 0 220 60" preserveAspectRatio="none" aria-hidden>
        <path d={CROWD} />
      </svg>
      <div className="cz-foot">
        <span>Complet</span>
        <span className="cz-rank">{rankTxt(card.rank)} au classement</span>
      </div>
    </div>
  );
}
