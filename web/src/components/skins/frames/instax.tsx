import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./instax.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Instantané » (id polaroid), 2026-12-15, demarche d'Urrikki.
// Remplace Grimoire (1/1, fausse matiere : cuir, laiton, papier de soie).
//
// Planche de tendance : la photo instantanee ; son cadre blanc, plus large en bas ;
// l'image qui se revele, du gris-brun au net ; le flash ; la date orange imprimee
// par l'appareil dans le coin ; le nom ecrit au marqueur noir dans la marge ; un
// mot au stylo ; le ruban de masking tape colle de travers ; le brillant du
// papier photo ; la photo qu'on secoue ; l'album, le mur de photos.
//
// Construction : le perso est la photo qu'on vient de prendre.
//   - Fond : la meme image, floue et agrandie (pas de fausse matiere).
//   - L'instantane, un peu penche, occupe presque toute la carte : grande photo
//     verticale (170 x 206), marge blanche du bas avec le nom au marqueur en
//     grand, et l'anime et le rang au stylo dessous.
//   - La date orange de l'appareil dans le coin de la photo (le jour).
//   - Typo : Permanent Marker (le nom), Caveat (le stylo), VT323 (la date).
// Version 2 (Urrikki : « l'idee est bonne mais ca s'arrete la ; les scotchs ne
// servent a rien ; il manque un effet, ca fait vide ») : la composition se
// construit autour de l'instantane.
//   - Derriere, deux instantanes deja pris du meme perso (autres cadrages,
//     couleurs deja passees), etales en eventail : la seance photo.
//   - L'effet de la pellicule instantanee : des fuites de lumiere orange et
//     rose qui coulent sur les bords de la photo, et le bord chimique sombre.
//   - Les scotchs sont retires.
// Version 3 (Urrikki : « fais juste une seule carte comme si c'etait un
// polaroid, avec une animation continue ; les cartes derriere rendent mal ») :
//   - la carte EST l'instantane : cadre blanc plein, marge large en bas ;
//     plus de fond flou ni d'eventail derriere.
// Version 4 (Urrikki : « une seule grosse carte, on dirait une bordure ;
// fais-la un peu plus petite et mets derriere des flashs comme s'il y avait
// des photographes ») :
//   - l'instantane, plus petit et un peu penche, au centre ;
//   - derriere : la meme image floue et assombrie (la salle), ou les flashs
//     des photographes eclatent au hasard, avec leur etoile de lumiere.
// Animations :
//   - boucle de 14 s : un flash, la photo repart du brun voile et se revele
//     de nouveau (on reprend la photo) ;
//   - en continu : les fuites de lumiere derivent, un reflet passe sur le brillant ;
//   - survol : flash, la photo se revele vite, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Flashs des photographes derriere l'instantane : x %, y %, taille (em), periode (s), retard (s) */
const FLASHES: [number, number, number, number, number][] = [
  [8, 10, 3.2, 3.1, 0.4],
  [92, 6, 2.6, 4.3, 1.7],
  [4, 52, 2.8, 3.7, 2.6],
  [96, 40, 3.4, 2.9, 0.9],
  [10, 92, 3, 4.1, 3.3],
  [90, 88, 2.6, 3.4, 2.1],
  [50, 2, 2.4, 5.2, 3.9],
  [97, 70, 2.2, 4.7, 0.2],
  [3, 30, 2, 5.5, 1.3],
];

/** Photo de l'instantane, dans le repere de la carte */
const PH = { x: 13, y: 13, w: 194, h: 222 };

export function Instax({ card, day }: P) {
  // date imprimee : le jour de la semaine (debut le 30 novembre 2026)
  const d = new Date(Date.UTC(2026, 10, 29 + day));
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="sk sk-pz">
      {/* La salle : la meme image, floue et sombre, et les flashs des photographes */}
      <Win x={0} y={0} w={220} h={307} className="pz-bg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="pz-press">
        {FLASHES.map(([x, y, s, p, d], i) => (
          <i key={i} className="pz-pop" style={{ left: `${x}%`, top: `${y}%`, fontSize: `${(s * 1.5).toFixed(1)}em`, "--p": `${p}s`, "--d": `${d}s` } as CSSProperties} />
        ))}
      </div>
      <div className="pz-snap">
        <i className="pz-frame" />
        <Win x={PH.x} y={PH.y} w={PH.w} h={PH.h} className="pz-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        {/* fuites de lumiere de la pellicule, sur les bords de la photo */}
        <div className="pz-leaks">
          <i className="pz-leak pz-leak-a" />
          <i className="pz-leak pz-leak-b" />
        </div>
        <i className="pz-gloss" />
        <div className="pz-date">
          '{two(d.getUTCFullYear() % 100)} {two(d.getUTCMonth() + 1)} {two(d.getUTCDate())}
        </div>
        <div className="pz-name fr-line" style={{ fontSize: fit(card.name, 2.1, 12, 1.15) }}>
          {card.name}
        </div>
        <div className="pz-note fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)}
        </div>
      </div>
      <i className="pz-flash" />
    </div>
  );
}
