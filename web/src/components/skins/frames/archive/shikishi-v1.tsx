import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./shikishi-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Dedicace » (id broderie), version 1 du 2026-12-16.
// Remplace Cellulo (1/1). Le shikishi : le carton dedicace qu'un mangaka
// dessine et signe en salon, l'objet le plus precieux d'un fan.
// Planche de tendance : le carton carre au liseré d'or, l'illustration au
// marqueur et a la couleur, la grande signature au feutre blanc ou or, la
// dedicace « pour ... », la date, le petit sceau rouge de l'auteur, le film
// protecteur qui brille, la file d'attente du salon.
// Construction :
//   - le carton : liseré d'or pailleté sur tout le tour, fin ;
//   - l'illustration (l'image) dedans ;
//   - en bas a droite, la grande signature au feutre or (le nom), penchee ;
//   - la dedicace et la date (le jour), au feutre blanc ;
//   - le sceau rouge de l'auteur porte le rang ;
//   - le film protecteur qui brille.
// Animations :
//   - entree : la signature s'ecrit de gauche a droite, puis le sceau tombe ;
//   - boucle : les paillettes d'or scintillent, un reflet passe sur le film ;
//   - survol : le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Shikishi({ card, day }: P) {
  return (
    <div className="sk sk-sh">
      <i className="sh-board" />
      <Win x={8} y={8} w={204} h={291} className="sh-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sh-shade" />
      <div className="sh-sign">
        <div className="sh-for">Pour Rakama !</div>
        <div className="sh-name fr-line" style={{ fontSize: fit(card.name, 2.1, 10, 1.05) }}>
          {card.name}
        </div>
        <div className="sh-date fr-line">
          {card.anime || "—"} · 2027.{String(day).padStart(2, "0")}
        </div>
      </div>
      <div className="sh-seal">{rankTxt(card.rank)}</div>
      <i className="sh-film" />
    </div>
  );
}
