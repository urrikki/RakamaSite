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
// marqueur, plan de ville, empreintes, coupure de journal, date, numero de dossier.
// 2026-12-27 (3/3) : les indices etaient des morceaux de l'image, « derangeant ».
// Ce sont maintenant de vrais papiers : plan de ville, fiche d'empreintes,
// coupure de journal, photo de traces de pas (enquete-indices.webp).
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

/** papiers : centre x, y, angle, nom ; dans l'ordre de la planche (plan, empreintes, journal, traces de pas) */
const INDICES: [number, number, number, string?][] = [
  [-22, -7.5, -4, "indice A"],
  [-17.5, 24, 5, "indice B"],
  [31, -0.5, 4],
  [33, 25.5, -5],
];
/** le fil : ce qui part vers le bas passe derriere la photo, le visage reste libre */
const DESSOUS = "M-22 -13 L-18 18 L11 1.2 L32 20 M-18 18 L10 39 L32 20";
const DESSUS = "M-22 -13 L11 1.2 L31 -9";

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
  return (
    <div className="sk sk-hj">
      <style>{CAMERA}</style>
      <div className="hj-cam">
        <i className="hj-liege" />
        {INDICES.map(([x, y, a, nom], i) => (
          <div key={i} className="hj-indice" style={{ left: `${x - 10}em`, top: `${y - 10}em`, rotate: `${a}deg`, backgroundPositionX: `${(i / 3) * 100}%` }}>
            {nom && <span>{nom}</span>}
          </div>
        ))}
        <div className="hj-note" style={{ left: "-10.5em", top: "-19em", rotate: "3deg" }}>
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
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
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
          [31, -9],
          [32, 20],
          [10, 39],
          [-3.5, -18],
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
