import type { Card as CardT } from "../../../../types";
import { Win, fit } from "../kit";
import "./arrivee-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ligne d'arrivee » (id fete-de-la-musique), v1 du 2026-12-16.
// Remplace Full Combo (3/2), la musique etant ecartee. L'ecran d'arrivee
// d'un jeu de course : le perso vient de gagner.
// Planche de tendance : le damier du drapeau d'arrivee qui ondule, le grand
// « 1er » dore penche, le chrono final et « NOUVEAU RECORD ! », le classement
// des tours, les couleurs d'interface de
// course (jaune, noir, blanc).
// Construction :
//   - l'image plein cadre ;
//   - en haut, une bande de damier qui ondule ;
//   - en bas a gauche, le grand « 1er » dore ;
//   - a droite du 1er : le nom, l'anime, le chrono (le rang en millisecondes)
//     et le tour (le jour) ;
//   - « NOUVEAU RECORD ! » qui clignote.
// Animations :
//   - entree : le 1er claque, le chrono defile jusqu'a son temps ;
//   - boucle : le damier ondule, le record clignote ;
//   - survol : le 1er s'illumine.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Arrivee({ card, day }: P) {
  const ms = card.rank ? String(card.rank % 1000).padStart(3, "0") : "999";
  const s = card.rank ? String(10 + (card.rank % 50)).padStart(2, "0") : "59";
  return (
    <div className="sk sk-ra">
      <Win x={0} y={0} w={220} h={307} className="ra-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ra-shade" />
      <div className="ra-flag">
        <i />
      </div>
      <div className="ra-record">NOUVEAU RECORD&nbsp;!</div>
      <div className="ra-foot">
        <div className="ra-pos">
          1<sup>er</sup>
        </div>
        <div className="ra-info">
          <div className="ra-name fr-line" style={{ fontSize: fit(card.name, 1.3, 11, 0.85) }}>
            {card.name}
          </div>
          <div className="ra-anime fr-line">{card.anime || "—"}</div>
          <div className="ra-time">
            <span>TEMPS</span>
            <b>
              1:{s}.{ms}
            </b>
          </div>
          <div className="ra-lap">TOUR {day}/7</div>
        </div>
      </div>
    </div>
  );
}
