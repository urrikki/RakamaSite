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
// Animations :
//   - boucle de 14 s : un flash, la photo repart du brun voile et se revele
//     de nouveau (on reprend la photo) ;
//   - en continu : les fuites de lumiere derivent, un reflet passe sur le brillant ;
//   - survol : flash, la photo se revele vite, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Photo de l'instantane, dans le repere de la carte */
const PH = { x: 13, y: 13, w: 194, h: 222 };

export function Instax({ card, day }: P) {
  // date imprimee : le jour de la semaine (debut le 30 novembre 2026)
  const d = new Date(Date.UTC(2026, 10, 29 + day));
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="sk sk-pz">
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
