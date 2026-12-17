import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt } from "./kit";
import "./asuivre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « A suivre » (id vitrail), version 1 du 2026-12-16.
// Remplace Gothique (2/1). La fin d'un episode d'anime : l'image se fige,
// vire au sepia, et la grosse fleche « A SUIVRE » arrive en bas.
// Planche de tendance : l'arret sur image, le virage sepia et le grain de
// pellicule, le vignettage, la fleche couleur kaki cernee de brun qui glisse
// depuis le bord, le numero de l'episode, le titre de l'episode, le petit
// zoom qui s'arrete net.
// Construction :
//   - l'image plein cadre : en couleurs, puis figee en sepia ;
//   - en haut a gauche, l'episode (le jour) et le rang ;
//   - en bas, le nom en titre d'episode, puis la fleche « A SUIVRE ».
// Animations (boucle de 9 s) :
//   - l'image avance doucement, s'arrete net : flash, coup de zoom et cadre
//     qui penche (plan debullé), sepia, grain, brulures de pellicule
//     orange dans deux coins (17/12, pour la sensation) ;
//   - la fleche glisse depuis la droite et se pose ;
//   - survol : la fleche frissonne.
// En grille et en mouvement reduit : l'image en sepia et la fleche posee.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function ASuivre({ card, day }: P) {
  return (
    <div className="sk sk-sq">
      <Win x={0} y={0} w={220} h={307} className="sq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sq-sepia" />
      <i className="sq-grain" />
      <i className="sq-flash" />
      <div className="sq-ep">
        ÉPISODE {day} <span>· {rankTxt(card.rank)}</span>
      </div>
      <div className="sq-title">
        <div className="sq-name fr-line" style={{ fontSize: fit(card.name, 1.4, 12, 0.9) }}>
          {card.name}
        </div>
        <div className="sq-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="sq-arrow">
        <Layer className="sq-arr">
          <path d="M4 276 L42 250 L42 262 L216 262 L216 290 L42 290 L42 302 Z" fill="#3a2a14" />
          <path d="M10 276 L39.5 256 L39.5 265 L212.5 265 L212.5 287 L39.5 287 L39.5 296 Z" fill="#cdbd88" />
          <path d="M39.5 265 L212.5 265 L212.5 270 L39.5 270 Z" fill="#e8dcb0" />
        </Layer>
        <b>À SUIVRE</b>
      </div>
    </div>
  );
}
