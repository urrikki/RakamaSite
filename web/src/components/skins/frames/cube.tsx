import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import { zoom } from "./scene";
import "./cube.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Casse-tete » (id fiche), 2026-12-23. Remplace Victoire (ecran de
// fin de jeu pose sur l'image).
// Phrase : un cube a tourner, tout melange ; les etages tournent un a un, clic,
// clic, clic : la derniere rotation remet le perso en place.
// Planche de tendance : plastique noir, pastilles brillantes de six couleurs,
// cliquetis, algorithmes, chronometre, table claire, ombre douce, vitesse.
// Un cube allonge (3 x 4 x 3, il existe vraiment) garde la forme de la carte :
// le perso est la face avant, douze pastilles. Jour = pastilles de couleur.
// Pastilles : vrai rendu 3D (cube.webp : six couleurs, puis un plastique perce
// qui se pose sur l'image). Une fois resolu, les joints se ferment : l'image
// devient entiere, le visage n'est plus barre.
// Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const T = 6.9;
const W = T * 3;
/** quarts de tour de depart de chaque etage, instant du dernier clic (en %) */
const ETAGES: [number, number][] = [
  [-1, 22],
  [2, 29],
  [1, 16],
  [-2, 35],
];
const RANGS = ETAGES.map(([q, f], i) => {
  const a = q * 90;
  const pas = Math.sign(q) * 90;
  const n = Math.abs(q);
  const cles = Array.from({ length: n }, (_, k) => {
    const fin = f - (n - 1 - k) * 9;
    return `${fin - 5}% { transform: rotateY(${a - pas * k}deg); animation-timing-function: cubic-bezier(0.5, 0, 0.2, 1.12); } ${fin}% { transform: rotateY(${a - pas * (k + 1)}deg); }`;
  }).join(" ");
  return `@keyframes zj-e${i} { 0% { transform: rotateY(${a}deg); } ${cles} ${88 + i}% { transform: rotateY(0deg); animation-timing-function: cubic-bezier(0.5, 0, 0.2, 1); } ${94 + i}%, 100% { transform: rotateY(${a}deg); } }`;
}).join("\n");
const CAMERA = `
@keyframes zj-cam {
  0% { transform: translateZ(-26em) rotateX(-24deg) rotateY(-40deg); animation-timing-function: ease-in-out; }
  20% { transform: translateZ(-24em) rotateX(-18deg) rotateY(34deg); animation-timing-function: ease-in-out; }
  33% { transform: translateZ(-20em) rotateX(-13deg) rotateY(-22deg); animation-timing-function: ${zoom(20, 0)}; }
  44%, 85% { transform: none; animation-timing-function: ${zoom(0.001, 26)}; }
  98%, 100% { transform: translateZ(-26em) rotateX(-24deg) rotateY(-40deg); }
}
${RANGS}`;

function Case({ x, y, n, src }: { x: number; y: number; n: number; src?: string }) {
  return (
    <div className="zj-case" style={{ left: `${x * T}em`, top: `${y * T}em`, "--n": `${(n / 6) * 100}%` } as CSSProperties}>
      {src && <img src={src} alt="" loading="lazy" decoding="async" draggable={false} style={{ left: `${-x * T}em`, top: `${-y * T}em` }} />}
    </div>
  );
}

export function Cube({ card, day, seed }: P) {
  const col = (i: number, r: number, k: number) => (seed + i * 7 + r * 5 + k * 3 + ((i * r) % 4)) % 6;
  return (
    <div className="sk sk-zj">
      <style>{CAMERA}</style>
      <i className="zj-fond" />
      <div className="zj-cam">
        <i className="zj-ombre" />
        <div className="zj-cube">
          {ETAGES.map((_, r) => (
            <div key={r} className={`zj-etage zj-e${r}`} style={{ animationName: `zj-e${r}` }}>
              {[0, 1, 2, 3].map((f) => (
                <div key={f} className="zj-face" style={{ transform: `rotateY(${f * 90}deg) translateZ(${W / 2}em)` }}>
                  {[0, 1, 2].map((x) =>
                    f === 0 ? (
                      <div key={x} className="zj-case" style={{ left: `${x * T}em`, top: 0, "--n": "100%" } as CSSProperties}>
                        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} style={{ left: `${-x * T}em`, top: `${-r * T - 0.6}em` }} />
                      </div>
                    ) : (
                      <Case key={x} x={x} y={0} n={col(f, r, x)} />
                    ),
                  )}
                </div>
              ))}
              {[90, -90].map((a) => (
                <div key={a} className="zj-bout" style={{ transform: `translateY(${T / 2 - W / 2}em) rotateX(${a}deg) translateZ(${T / 2}em)` }}>
                  {(r === 0 && a === 90) || (r === 3 && a === -90) ? Array.from({ length: 9 }, (_, i) => <Case key={i} x={i % 3} y={Math.floor(i / 3)} n={col(5, i, r)} />) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="zj-plein">
        <Win x={0} y={0} w={220} h={307} className="zj-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i />
      </div>
      <div className="zj-nom">
        <b className="fr-line" style={{ fontSize: fit(card.name, 1.95, 12, 1.0) }}>
          {card.name}
        </b>
        <span>
          <em>{rankTxt(card.rank)}</em>
          <u className="fr-line">{card.anime || "—"}</u>
        </span>
        <i>
          {Array.from({ length: 7 }, (_, i) => (
            <s key={i} data-on={i < day ? "" : undefined} style={{ backgroundPositionX: `${((seed % 6) / 6) * 100}%` }} />
          ))}
        </i>
      </div>
    </div>
  );
}
