import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./jaquette.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Jaquette » (id vinyle), version 1 du 2026-12-16.
// Remplace Vinyle (2/3), la musique etant ecartee. Le perso en heros de la
// jaquette de son propre jeu video, dans son boitier plastique.
// Planche de tendance : la bande de la console en haut (logo, couleur de la
// marque), le logo du jeu en grandes lettres metalliques, le boitier
// plastique avec sa tranche et ses reflets, l'autocollant « edition
// collector », la case de l'age, le logo de l'editeur, le reflet qui glisse
// quand on tourne la boite.
// Construction :
//   - l'image plein cadre sous le plastique ;
//   - en haut, la bande de la console « RAKAMA STATION » ;
//   - la tranche du boitier a gauche ;
//   - le logo du jeu (le nom) en metal, le sous-titre (l'anime) ;
//   - en bas a gauche la case d'age, a droite l'editeur ;
//   - l'autocollant rond « collector » porte le rang.
// Animations :
//   - entree : le logo se pose avec un eclat ;
//   - boucle : un reflet glisse sur le plastique, l'eclat passe sur le logo ;
//   - survol : le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Jaquette({ card, day }: P) {
  return (
    <div className="sk sk-jv">
      <Win x={0} y={0} w={220} h={307} className="jv-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="jv-shade" />
      <div className="jv-band">
        <span className="jv-logo">
          <i />
          RAKAMA<b>STATION</b>
        </span>
        <span className="jv-ver">VERSION FR</span>
      </div>
      <div className="jv-title">
        <div className="jv-name fr-line" style={{ fontSize: fit(card.name, 2.1, 10, 1) }}>
          {card.name}
        </div>
        <div className="jv-sub fr-line">— {card.anime || "—"} —</div>
      </div>
      <div className="jv-sticker">
        <small>ÉDITION</small>
        <b>COLLECTOR</b>
        <span>{rankTxt(card.rank)}</span>
      </div>
      <div className="jv-foot">
        <span className="jv-age">
          <b>{day + 5}</b>
          <small>ans</small>
        </span>
        <span className="jv-pub">RAKAMA GAMES</span>
      </div>
      <i className="jv-spine" />
      <i className="jv-gloss" />
    </div>
  );
}
