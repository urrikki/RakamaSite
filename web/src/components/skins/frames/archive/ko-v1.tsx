import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./ko-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « K.O. » (id annees-folles), version 1 du 2026-12-16.
// Remplace Rideau de perles (1/4). La fin d'un round de jeu de combat : la
// barre de l'adversaire tombe a zero et « K.O. » claque a l'ecran.
// Planche de tendance : les deux barres de vie en haut et le chrono entre
// elles, la trainee rouge quand la vie descend, l'eclair blanc et la
// secousse de l'impact, les enormes lettres « K.O. » rouges cernees de jaune,
// les fissures d'impact, « PERFECT », le nom du gagnant.
// Construction :
//   - l'image plein cadre ;
//   - en haut, la barre du perso (pleine, son rang) et celle de l'adversaire
//     (qui se vide), le chrono au milieu (le jour) ;
//   - sous le visage, « K.O. » en tres grand avec ses eclats ;
//   - en bas, « PERFECT » et le nom du gagnant.
// Animations (boucle de 7 s) :
//   - la barre adverse se vide, eclair blanc, la carte tremble, « K.O. »
//     claque, puis « PERFECT » sort ;
//   - survol : « K.O. » reclaque en boucle.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Ko({ card, day }: P) {
  return (
    <div className="sk sk-xk">
      <div className="xk-shake">
        <Win x={0} y={0} w={220} h={307} className="xk-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="xk-shade" />
      <i className="xk-flash" />
      <div className="xk-hud">
        <div className="xk-bar xk-me">
          <i>
            <i />
          </i>
          <span>{rankTxt(card.rank)}</span>
        </div>
        <div className="xk-time">{String(day * 11).padStart(2, "0")}</div>
        <div className="xk-bar xk-foe">
          <i>
            <i className="xk-trail" />
            <i />
          </i>
          <span>ADVERSAIRE</span>
        </div>
      </div>
      <div className="xk-ko">
        <i className="xk-burst" />
        <b>K.O.</b>
      </div>
      <div className="xk-txt">
        <div className="xk-perfect">PERFECT</div>
        <div className="xk-name fr-line" style={{ fontSize: fit(card.name, 1.45, 12, 0.9) }}>
          {card.name}
        </div>
        <div className="xk-anime fr-line">{card.anime || "—"} · gagne le round</div>
      </div>
    </div>
  );
}
