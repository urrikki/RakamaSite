import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import { zoom } from "../scene";
import "./pinces-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Machine à pinces » (id carte-a-jouer), 2026-12-23. Remplace Pick up
// (ecran de tirage pose sur l'image).
// Phrase : la machine a pinces de la salle d'arcade ; la pince descend dans le
// tas de peluches, serre une boite, la souleve et l'amene contre la vitre :
// dans la boite, c'est lui.
// Planche de tendance : rose de vitrine, etoiles, peluches rondes, chrome,
// cable, neons, boite de figurine, autocollant de prix, reflets de la vitre.
// Le nom est l'etiquette de la boite. Jour = credits allumes.
// Pince (ouverte, fermee), peluches et fond : vrais rendus 3D (pince-*.webp).
// Boucle de 17 s : elle descend, serre, remonte ; a la fin elle lache.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CAMERA = `
@keyframes pj-cam {
  0%, 22% { transform: translate3d(0, -4em, -34em); animation-timing-function: ${zoom(34, 0)}; }
  42%, 84% { transform: none; animation-timing-function: ${zoom(0.001, 34)}; }
  97%, 100% { transform: translate3d(0, -4em, -34em); }
}`;
/** x, y, z, taille, peluche, angle */
const TAS: [number, number, number, number, number, number][] = [
  [-19, 25, -5, 13, 1, -8],
  [-8, 27, -5, 12, 3, 12],
  [16, 26, -5, 13, 0, -10],
  [28, 25, -5, 13, 2, 9],
  [-27, 31, -1, 14, 2, 14],
  [34, 31, -1, 14, 1, -12],
  [-17, 33, 2.5, 14, 0, 10],
  [23, 33, 2.5, 14, 1, -8],
  [-6.6, 24.6, 4, 11.5, 2, -10],
  [16.6, 25, 4, 11, 0, 12],
  [-3, 36, 5, 14, 3, 6],
  [11, 37, 5, 14, 0, -9],
];

export function Pinces({ card, day }: P) {
  return (
    <div className="sk sk-pj">
      <style>{CAMERA}</style>
      <div className="pj-cam">
        <i className="pj-mur" />
        {TAS.slice(0, 6).map(([x, y, z, w, k, a], i) => (
          <i key={i} className="pj-peluche" style={{ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${w}em`, transform: `translateZ(${z}em) rotate(${a}deg)`, backgroundPositionX: `${(k / 3) * 100}%` } as CSSProperties} />
        ))}
        <div className="pj-prise">
          <div className="pj-boite">
            <Win x={0} y={0} w={220} h={307} className="pj-img">
              <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            </Win>
            <i className="pj-plastique" />
            <div className="pj-nom">
              <b className="fr-line" style={{ fontSize: fit(card.name, 1.95, 12, 1.0) }}>
                {card.name}
              </b>
              <span>
                <em>{rankTxt(card.rank)}</em>
                <u className="fr-line">{card.anime || "—"}</u>
              </span>
            </div>
          </div>
        </div>
        <div className="pj-pince">
          <i />
          <i />
        </div>
        {TAS.slice(6).map(([x, y, z, w, k, a], i) => (
          <i key={i} className="pj-peluche pj-devant" style={{ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${w}em`, transform: `translateZ(${z}em) rotate(${a}deg)`, backgroundPositionX: `${(k / 3) * 100}%` } as CSSProperties} />
        ))}
      </div>
      <i className="pj-vitre" />
      <div className="pj-credits">
        {Array.from({ length: 7 }, (_, i) => (
          <u key={i} data-on={i < day ? "" : undefined} />
        ))}
      </div>
    </div>
  );
}
