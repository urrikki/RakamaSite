import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit } from "../kit";
import "./figurine-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Figurine » (id radio), version 1 du 2026-12-15. Remplace Neons
// de Tokyo (1/1), En live et Generique.
// Planche de tendance (boite de figurine a l'echelle) : boite cartonnee
// imprimee et brillante, grande fenetre de plastique transparent (reflets,
// arete du plastique), logo de la collection, echelle « 1/7 », nom du perso
// en logo, titre de la serie, autocollant rond « edition limitee », numero
// de catalogue, code-barres, face laterale de la boite ; lumiere de vitrine.
// Construction : la carte EST la face avant de la boite, vue un peu de biais
// (la face laterale a droite). La fenetre montre le perso en grand ; le haut
// porte la collection et l'echelle, le bas le nom en logo, la serie et le
// numero (le rang). L'autocollant dore est colle sur le plastique, dans un
// coin, hors du visage.
// Animations :
//   - entree : la boite monte dans la lumiere de la vitrine ;
//   - boucle : un reflet passe sur le plastique, l'autocollant brille ;
//   - survol : le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Fenetre de plastique, dans le repere 220 x 307 (face avant : x 0 a 206) */
const WIN = { x: 8, y: 34, w: 190, h: 208 };

/** Code-barres : largeurs de barres tirees du numero */
function bars(n: number): number[] {
  let v = (n * 2654435761) >>> 0;
  return Array.from({ length: 22 }, () => {
    v = (v * 1103515245 + 12345) >>> 0;
    return 1 + ((v >>> 16) % 3);
  });
}

export function Figurine({ card, day }: P) {
  const num = card.rank && card.rank <= 9999 ? String(card.rank).padStart(4, "0") : "5000+";
  return (
    <div className="sk sk-fg">
      <div className="fg-box">
        {/* face laterale, a droite */}
        <div className="fg-side">
          <span>RAKAMA FIGURE COLLECTION</span>
        </div>
        <div className="fg-front">
          <i className="fg-band" />
          <div className="fg-brand">
            <b>RAKAMA</b>
            <span>FIGURE COLLECTION</span>
          </div>
          <div className="fg-scale">
            <b>1/7</b>
            <span>SCALE</span>
          </div>
          {/* la fenetre de plastique et le perso dedans */}
          <Win x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} className="fg-win">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="fg-plastic" />
          <i className="fg-glare" />
          <div className="fg-sticker">
            <small>限定版</small>
            <b>LIMITED</b>
          </div>
          <div className="fg-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.05) }}>
            {card.name}
          </div>
          <div className="fg-series fr-line">{card.anime || "—"}</div>
          <div className="fg-foot">
            <span>
              N° <b>{num}</b> · lot {day}
            </span>
            <span className="fg-code" aria-hidden>
              {bars(card.rank ?? 5000).map((w, i) => (
                <i key={i} style={{ "--w": w } as CSSProperties} />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
