import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import { zoom } from "../scene";
import "./popup-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Livre pop-up » (id tarot), 2026-12-23. Remplace Profil (ecran).
// Phrase : un vieux livre d'images relie en bleu nuit et or ; la couverture
// tourne, et tout un decor de papier decoupe se deplie autour du heros.
// Planche de tendance : cuir bleu, dorure, lune, sapins, papier epais, tranche
// blanche, nuages, etoiles au bout d'un fil, ruban, lampe de chevet, conte.
// Le perso est la page du fond ; le nom est sur la banderole ; jour = chapitre.
// Couverture et plans de papier : vrais rendus 3D (popup-*.webp), chaque plan a
// sa profondeur dans la scene CSS.
// Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CHAPITRES = ["I", "II", "III", "IV", "V", "VI", "VII"];
const CAMERA = `
@keyframes lj-cam {
  0%, 6% { transform: translateZ(-13em) rotateX(5deg) rotateY(-9deg); animation-timing-function: ${zoom(13, 0)}; }
  34%, 84% { transform: none; animation-timing-function: ${zoom(0.001, 13)}; }
  97%, 100% { transform: translateZ(-13em) rotateX(5deg) rotateY(-9deg); }
}`;

export function Popup({ card, day }: P) {
  return (
    <div className="sk sk-lj">
      <style>{CAMERA}</style>
      <div className="lj-cam">
        <i className="lj-table" />
        <Win x={0} y={0} w={220} h={307} className="lj-page">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="lj-ombre" />
        <i className="lj-nuages" />
        <i className="lj-arbre" />
        <i className="lj-sapins" />
        <div className="lj-ruban">
          <b className="fr-line" style={{ fontSize: fit(card.name, 1.85, 12, 0.98) }}>
            {card.name}
          </b>
          <span className="fr-line">{card.anime || "—"}</span>
        </div>
        <div className="lj-bas">
          Chapitre {CHAPITRES[(day - 1) % 7]} · {rankTxt(card.rank)}
        </div>
        <div className="lj-couverture">
          <i />
          <i />
        </div>
      </div>
      <i className="lj-lampe" />
    </div>
  );
}
