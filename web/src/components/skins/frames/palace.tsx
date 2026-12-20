import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./palace.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ascenseur » (id hublot), version 2 du 2026-12-20. La premiere
// etait dessinee en degrades : « pas tres belle, la 3D ne justifie pas ».
// Meme scenario, matieres refaites en vrais rendus 3D (src/assets/cartes,
// palace-*.webp) : marbre noir veine d'or, laiton, soleil art deco, portes en
// eventail, sol en ecailles. References : hall du Chrysler Building, ascenseurs
// des palaces des annees 20.
// On est dans le hall, l'aiguille du cadran monte a l'etage du jour, on
// s'approche, les portes coulissent : le perso est dans la cabine. Son nom
// s'allume dans l'imposte, au-dessus de la porte. Puis on recule.
// Boucle de 17 s. Le mur est a z = 0, la vue lointaine recule de FAR em.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EYE = 40;
const FAR = 40;

/** avance et recul reglés sur la taille apparente : vitesse douce */
const ease = (back: boolean) => {
  const s0 = EYE / (EYE + FAR);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const e = t * t * t * (t * (t * 6 - 15) + 10);
    const d = (EYE * (1 / Math.pow(s0, back ? e : 1 - e) - 1)) / FAR;
    return (back ? d : 1 - d).toFixed(4);
  });
  return `linear(${pts.join(",")})`;
};
const CAMERA = `
@keyframes ez-cam {
  0%, 9% { transform: translateZ(-${FAR}em); animation-timing-function: ${ease(false)}; }
  32%, 84% { transform: translateZ(0); animation-timing-function: ${ease(true)}; }
  99%, 100% { transform: translateZ(-${FAR}em); }
}`;

/** angle de l'aiguille pour l'etage n (1 a 7), comme les ronds du cadran rendu */
const angle = (n: number) => ((n - 4) * 0.42 * 180) / Math.PI;

export function Palace({ card, day }: P) {
  return (
    <div className="sk sk-ez">
      <style>{CAMERA}</style>
      <div className="ez-cam">
        <div className="ez-miroir">
          <i className="ez-mur" />
        </div>
        <div className="ez-sol" />
        <div className="ez-cabine">
          <Win x={0} y={0} w={220} h={307} className="ez-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="ez-ombre" />
          <i className="ez-porte ez-g" />
          <i className="ez-porte ez-d" />
        </div>
        <i className="ez-mur" />
        {Array.from({ length: 7 }, (_, i) => {
          const a = (angle(i + 1) * Math.PI) / 180;
          return (
            <b key={i} className={`ez-num${i + 1 === day ? " is-jour" : ""}`} style={{ left: `${(11 + 5.05 * Math.sin(a)) / 1.25}em`, top: `${(-0.05 - 5.05 * Math.cos(a)) / 1.25}em` }}>
              {i + 1}
            </b>
          );
        })}
        <i className="ez-aiguille" style={{ "--a": `${angle(day)}deg` } as CSSProperties} />
        <div className="ez-nom">
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.5, 10.5, 1.15) }}>
            {card.name}
          </b>
          <span>
            <em>Étage {day}</em>
            <i className="fr-line">{card.anime || "—"}</i>
            <em>{rankTxt(card.rank)}</em>
          </span>
        </div>
        <i className="ez-jour" />
      </div>
    </div>
  );
}
