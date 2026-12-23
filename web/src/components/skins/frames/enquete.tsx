import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import { doux, courbe } from "./scene";
import "./enquete.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tableau d'enquete » (id encre), 2026-12-23. Remplace Carte gradee
// (2/2 : « ca ressemble trop a Instantane »). Ici pas de cadre blanc : une
// grande photo sur un mur d'indices.
// Phrase : la nuit, une lampe balaie le tableau de liege d'un detective ; elle
// suit le fil rouge d'indice en indice, jusqu'a la feuille « ? », qui tombe :
// c'est lui.
// Planche de tendance : liege, punaises rouges, fil rouge, agrandissements en
// noir et blanc, papier plie, machine a ecrire, tampon, loupe, lampe de bureau,
// marqueur, date, numero de dossier.
// Les indices sont des agrandissements du perso lui-meme (oeil, bouche, main).
// Rang = numero du dossier, jour = jour d'enquete.
// Liege, punaise, feuille et loupe : vrais rendus 3D (enquete-*.webp).
// Boucle de 18 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** place de la camera (centre vise, en em de la carte), recul */
const pas = (x: number, y: number, z: number) => `translate3d(${11 - x}em, ${15.35 - y}em, ${-z}em)`;
const c = courbe(doux);
const CAMERA = `
@keyframes hj-cam {
  0%, 3% { transform: ${pas(-22, -6, 4)}; animation-timing-function: ${c}; }
  13%, 15% { transform: ${pas(-17, 25, 6)}; animation-timing-function: ${c}; }
  27%, 30% { transform: ${pas(11, 15.35, 34)}; animation-timing-function: ${c}; }
  42%, 86% { transform: translate3d(0, 0, 0); animation-timing-function: ${c}; }
  99%, 100% { transform: ${pas(-22, -6, 4)}; }
}`;

/** agrandissements : x, y, largeur, hauteur, angle, zoom, point vise dans l'image */
const INDICES: [number, number, number, number, number, number, number, number][] = [
  [-31, -14, 18, 13, -4, 3.4, 36, 34],
  [-26, 17, 17, 14, 5, 3, 55, 58],
  [27, -10, 16, 19, 4, 2.4, 66, 26],
  [28, 20, 17, 13, -5, 3.2, 40, 74],
];
/** le fil : ce qui part vers le bas passe derriere la photo, le visage reste libre */
const DESSOUS = "M-22 -13 L-18 18 L11 1.2 L36 21 M-18 18 L10 39 L36 21";
const DESSUS = "M-22 -13 L11 1.2 L35 -9";

function Fil({ d }: { d: string }) {
  return (
    <svg className="hj-fils" viewBox="-40 -30 102 90" aria-hidden>
      <path d={d} className="hj-f0" />
      <path d={d} className="hj-f1" />
      <path d={d} className="hj-f2" />
    </svg>
  );
}

export function Enquete({ card, day }: P) {
  const src = card.image;
  return (
    <div className="sk sk-hj">
      <style>{CAMERA}</style>
      <div className="hj-cam">
        <i className="hj-liege" />
        {INDICES.map(([x, y, w, h, a, z, px, py], i) => (
          <div key={i} className="hj-indice" style={{ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${h}em`, rotate: `${a}deg` } as CSSProperties}>
            <img src={src} alt="" loading="lazy" decoding="async" draggable={false} style={{ width: `${w * z * 0.62}em`, height: `${w * z * 0.62 * 1.42}em`, left: `${w / 2 - (w * z * 0.62 * px) / 100}em`, top: `${h / 2 - (w * z * 0.62 * 1.42 * py) / 100}em` }} />
            <span>{["indice A", "indice B", "vu ici ?", "à vérifier"][i]}</span>
          </div>
        ))}
        <div className="hj-note" style={{ left: "-13em", top: "-16em", rotate: "3deg" }}>
          Dossier
          <b>{rankTxt(card.rank)}</b>
          {day === 1 ? "1er jour" : `${day}e jour`} d'enquête
        </div>
        <div className="hj-note hj-bas" style={{ left: "9em", top: "36em", rotate: "-4deg" }}>
          Qui est-ce ?
        </div>
        <Fil d={DESSOUS} />
        <div className="hj-photo">
          <Win x={0} y={0} w={220} h={307} className="hj-img">
            <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
        </div>
        <div className="hj-feuille">
          <b>?</b>
        </div>
        <div className="hj-etiquette">
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.1, 12, 1.08) }}>
            {card.name}
          </b>
          <span className="fr-line">{card.anime || "—"}</span>
          <small>
            dossier {rankTxt(card.rank)} · jour {day}/7
          </small>
        </div>
        <Fil d={DESSUS} />
        {[
          [-22, -13],
          [-18, 18],
          [11, 1.2],
          [35, -9],
          [36, 21],
          [10, 39],
          [-6, -15],
        ].map(([x, y], i) => (
          <i key={i} className="hj-punaise" style={{ left: `${x - 1.15}em`, top: `${y - 1.5}em` }} />
        ))}
        <div className="hj-tampon">Identifié</div>
        <i className="hj-loupe" />
      </div>
      <i className="hj-lampe" />
    </div>
  );
}
