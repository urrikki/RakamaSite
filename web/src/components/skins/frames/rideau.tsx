import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./rideau.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Lever de rideau » (id broderie), 2026-12-23. Remplace Dedicace.
// Phrase : la salle est noire, un projecteur cherche sur le velours rouge ; on
// frappe les trois coups, le rideau s'ouvre : il est en scene.
// Planche de tendance : velours rouge, franges d'or, lambrequin, rampe a
// coquilles, plancher cire, poursuite, trois coups, affiche, applaudissements.
// Le nom est sur le devant de la scene. Jour = feux de la rampe allumes.
// Velours, lambrequin, coquilles et bois : vrais rendus 3D (theatre-*.webp).
// Boucle de 17 s : trois coups a 2,7 s, ouverture a 4,4 s, fermeture a la fin.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Rideau({ card, day }: P) {
  return (
    <div className="sk sk-jy">
      <div className="jy-scene">
        <div className="jy-acteur">
          <Win x={0} y={0} w={220} h={307} className="jy-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
        </div>
        <i className="jy-lumiere" />
        <i className="jy-pan" />
        <i className="jy-pan jy-droit" />
        <i className="jy-nuit" />
        <i className="jy-lambrequin" />
        <div className="jy-avant">
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.1, 12, 1.08) }}>
            {card.name}
          </b>
          <span>
            <em>{rankTxt(card.rank)}</em>
            <u className="fr-line">{card.anime || "—"}</u>
          </span>
        </div>
        <div className="jy-rampe">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} data-on={i < day ? "" : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
