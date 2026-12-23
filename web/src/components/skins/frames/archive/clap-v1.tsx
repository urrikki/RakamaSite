import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./clap-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Clap » (id 14-juillet), version 1 du 2026-12-16.
// Remplace 14 Juillet (1/1). Le tournage du film du perso : la claquette se
// ferme devant la camera, « Moteur... action ! ».
// Planche de tendance : la claquette noire et ses lignes a la craie, le bras
// raye noir et blanc qui claque, les champs « PROD. », « SCENE », « PRISE »,
// « REAL. », le titre ecrit a la main, le cadre de visee de la camera (coins
// blancs, croix du centre), le petit tremblement de la main, le flash du
// clap.
// Construction :
//   - l'image plein cadre, avec les coins du cadre de visee ;
//   - en bas, la claquette tenue un peu penchee : le bras raye en haut, la
//     planche a la craie dessous (titre = nom, scene = jour, prise = rang).
// Animations :
//   - boucle de 6 s : le bras s'ouvre, la claquette tremble un peu, le bras
//     claque (eclair, secousse) ;
//   - survol : le bras claque en boucle.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Clap({ card, day }: P) {
  return (
    <div className="sk sk-cl">
      <Win x={0} y={0} w={220} h={307} className="cl-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="cl-view" />
      <i className="cl-flash" />
      <div className="cl-board">
        <i className="cl-arm" />
        <i className="cl-base" />
        <div className="cl-slate">
          <div className="cl-row cl-prod">
            <span>PROD.</span> RAKAMA STUDIO
          </div>
          <div className="cl-title fr-line" style={{ fontSize: fit(card.name, 1.5, 12, 0.9) }}>
            {card.name}
          </div>
          <div className="cl-grid">
            <div>
              <span>SCÈNE</span>
              <b>{day}</b>
            </div>
            <div>
              <span>PRISE</span>
              <b>{rankTxt(card.rank).replace("#", "")}</b>
            </div>
            <div className="cl-wide">
              <span>D'APRÈS</span>
              <em className="fr-line">{card.anime || "—"}</em>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
