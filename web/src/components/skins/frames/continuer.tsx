import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./continuer.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Continue ? » (id graffiti), version 1 du 2026-12-16.
// Remplace Eclipse (2/1). L'ecran de fin de partie des bornes d'arcade :
// le heros est tombe, le compte a rebours decide s'il revient.
// Planche de tendance : « GAME OVER » rouge, l'image du heros passee au gris,
// le gros chiffre du compte a rebours 9 a 0, « CONTINUE ? », « INSERT COIN »
// qui clignote, le score et les credits, la lumiere rouge de la borne.
// Construction :
//   - l'image plein cadre, grise et voilee de rouge sur les bords ;
//   - en haut, GAME OVER en lettres de borne ;
//   - en bas, CONTINUE ? et le gros compte a rebours ; le nom en joueur 1,
//     le rang en score, les credits (le jour), INSERT COIN.
// Animations :
//   - entree : l'image perd ses couleurs, GAME OVER tombe ;
//   - boucle : le compte a rebours descend de 9 a 0, INSERT COIN clignote ;
//   - survol : une piece est inseree, le heros reprend ses couleurs,
//     « CONTINUE ! ».
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const DIGITS = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

export function Continuer({ card, day }: P) {
  return (
    <div className="sk sk-go">
      <Win x={0} y={0} w={220} h={307} className="go-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="go-red" />
      <i className="go-scan" />
      <div className="go-over">
        GAME OVER
      </div>
      <div className="go-p1">
        <span className="go-tag">1P</span>
        <span className="go-name fr-line" style={{ fontSize: fit(card.name, 1.05, 16, 0.8) }}>
          {card.name}
        </span>
      </div>
      <div className="go-score">
        SCORE <b>{rankTxt(card.rank)}</b>
      </div>
      <div className="go-ask">
        <span className="go-q">CONTINUE ?</span>
        <span className="go-yes">CONTINUE !</span>
        <span className="go-count">
          <span>
            {DIGITS.map((d) => (
              <i key={d}>{d}</i>
            ))}
          </span>
        </span>
      </div>
      <div className="go-foot">
        <span className="go-coin">INSERT COIN</span>
        <span className="fr-line go-anime">{card.anime || "—"}</span>
        <span>CRÉDIT {day}</span>
      </div>
    </div>
  );
}
