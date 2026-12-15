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
//   - Deux bouts de masking tape en aplat, translucides, aux coins du haut.
//   - Typo : Permanent Marker (le nom), Caveat (le stylo), VT323 (la date).
// Animations :
//   - entree : un flash, puis la photo se revele lentement, du brun au net ;
//   - boucle : un reflet passe sur le brillant de la photo ;
//   - survol : nouveau flash, la photo se revele encore, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Photo de l'instantane, dans le repere de la carte avant inclinaison */
const PH = { x: 25, y: 20, w: 170, h: 206 };

export function Instax({ card, day }: P) {
  // date imprimee : le jour de la semaine (debut le 30 novembre 2026)
  const d = new Date(Date.UTC(2026, 10, 29 + day));
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="sk sk-pz">
      <Win x={0} y={0} w={220} h={307} className="pz-bg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="pz-snap">
        <i className="pz-frame" />
        <Win x={PH.x} y={PH.y} w={PH.w} h={PH.h} className="pz-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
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
        <i className="pz-tape pz-tape-l" />
        <i className="pz-tape pz-tape-r" />
      </div>
      <i className="pz-flash" />
    </div>
  );
}
