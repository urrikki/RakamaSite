import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./gradee.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte gradee » (id encre), version 1 du 2026-12-16.
// Remplace Encre et aquarelle (1/1). Le reve du collectionneur : la carte du
// perso, notee 10 et scellee dans son boitier de gradation.
// Planche de tendance : le boitier d'acrylique epais aux coins arrondis, ses
// biseaux qui accrochent la lumiere, l'etiquette du haut (annee, serie,
// numero, nom, note), la grosse note « 10 GEM MINT », le sceau holographique
// anti-contrefacon, le code-barres, le reflet du plastique qui suit la main.
// Construction :
//   - derriere, la meme image floue et sombre, eclairee par un spot de
//     vitrine, quelques eclats ; le boitier, plus petit et un peu penche,
//     pose devant ;
//   - l'etiquette en haut : a gauche annee, anime, nom, rang ; a droite la
//     note ; un petit sceau holographique ;
//   - dessous, la carte elle-meme (l'image), avec son liseré blanc ;
//   - biseaux et reflets du plastique par-dessus.
// Animations :
//   - entree : le boitier se pose, le reflet passe ;
//   - boucle : le sceau holo change de couleur, un reflet traverse le
//     boitier toutes les 7 s ;
//   - survol : le reflet suit la souris, le boitier s'incline un peu.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Gradee({ card, day }: P) {
  return (
    <div className="sk sk-gd">
      <Win x={0} y={0} w={220} h={307} className="gd-bg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gd-spot" />
      <div className="gd-sparks">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ left: `${6 + ((i * 41) % 88)}%`, top: `${8 + ((i * 29) % 80)}%`, animationDelay: `${(i * 0.7) % 5}s` }} />
        ))}
      </div>
      <div className="gd-slab">
      <div className="gd-case">
        <div className="gd-label">
          <div className="gd-l">
            <div className="gd-set fr-line">2027 RAKAMA · {card.anime || "—"}</div>
            <div className="gd-name fr-line" style={{ fontSize: fit(card.name, 1.05, 14, 0.75) }}>
              {card.name}
            </div>
            <div className="gd-no">
              {rankTxt(card.rank)} <span>· semaine {day}</span>
            </div>
          </div>
          <div className="gd-r">
            <small>GEM MINT</small>
            <b>10</b>
          </div>
          <i className="gd-holo" />
          <i className="gd-code" />
        </div>
        <i className="gd-well" />
      </div>
      <Win x={21} y={71} w={178} h={222} className="gd-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gd-glare" />
      </div>
    </div>
  );
}
