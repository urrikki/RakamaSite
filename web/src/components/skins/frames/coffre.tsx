import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import { zoom } from "./scene";
import "./coffre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Coffre-fort » (id azulejo), 2026-12-23. Remplace Selection (ecran
// de choix du combattant).
// Phrase : la porte ronde de la salle des coffres ; le volant tourne, la porte
// d'acier pivote, une lumiere d'or deborde, on entre : la piece la plus
// precieuse, c'est lui.
// Planche de tendance : acier brosse, laiton, boulons, volant a cinq branches,
// lingots empiles, lumiere chaude dans le froid, gravure, numero de serie.
// Le nom est grave sur un lingot ; rang = numero du coffre, jour = tour de clef.
// Porte, volant, mur, or et lingot : vrais rendus 3D (coffre-*.webp). La porte a
// une epaisseur (disques empiles) ; le perso est au fond (z = -18,4 em) et la
// camera finit exactement devant lui.
// Boucle de 17 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CAMERA = `
@keyframes ox-cam {
  0%, 4% { transform: translateZ(-14em); animation-timing-function: ease-in-out; }
  24% { transform: translateZ(-9em); animation-timing-function: ${zoom(9, -18.4)}; }
  43%, 85% { transform: translateZ(18.4em); animation-timing-function: ${zoom(-18.4, 14)}; }
  95%, 100% { transform: translateZ(-14em); }
}`;

export function Coffre({ card, day }: P) {
  return (
    <div className="sk sk-ox">
      <style>{CAMERA}</style>
      <div className="ox-cam">
        <i className="ox-or" />
        <div className="ox-piece">
          <Win x={0} y={0} w={220} h={307} className="ox-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="ox-dore" />
          {[0, 1, 2].map((i) => (
            <i key={i} className="ox-pile" style={{ left: `${0.2 + i * 7.3}em` }} />
          ))}
          <div className="ox-lingot">
            <b className="fr-line" style={{ fontSize: fit(card.name, 2.05, 12, 1.05) }}>
              {card.name}
            </b>
            <span className="fr-line">{card.anime || "—"}</span>
            <small>
              Coffre {rankTxt(card.rank)} · {day}/7
            </small>
          </div>
        </div>
        <i className="ox-lueur" />
        <i className="ox-paroi" />
        <div className="ox-porte">
          <i className="ox-dos" />
          {[-2.2, -2, -1.8, -1.6, -1.4, -1.2, -1, -0.8, -0.6, -0.4, -0.2].map((z) => (
            <i key={z} className="ox-tranche" style={{ transform: `translateZ(${z}em)` }} />
          ))}
          <i className="ox-face" />
          <i className="ox-volant" />
        </div>
      </div>
      <i className="ox-eclat" />
    </div>
  );
}
