import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./meduses.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Les méduses » (id 14-juillet), 2026-12-23. Remplace Clap.
// Phrase : la salle des meduses d'un grand aquarium, la nuit. Il fait noir ;
// une grande meduse monte devant nous et sa lumiere decouvre le perso.
// Planche de tendance : noir bleute, rose et cyan electriques, cloches qui
// battent, voiles, filaments, bulles, silence, vitre immense, lenteur.
// Le perso est eclaire PAR les meduses : le noir est un calque troue qui suit
// la grande, puis s'ouvre. Les petites restent sur les bords et passent devant.
// Meduse : vrai rendu 3D, douze poses (src/assets/cartes/meduse.webp).
// Boucle de 18 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** x, y de depart, taille, duree, retard, profondeur (souris) */
const BANC: [number, number, number, number, number, number][] = [
  [-4.7, 8, 1.0, 17, -3, 1.6],
  [18, 13.5, 1.15, 19, -11, 2],
  [17.6, -4, 0.62, 23, -7, 0.8],
  [-1.6, 22, 0.55, 21, -15, 0.7],
  [15.4, 25, 0.44, 25, -2, 0.5],
];

export function Meduses({ card, day }: P) {
  return (
    <div className="sk sk-uj">
      <Win x={0} y={0} w={220} h={307} className="uj-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="uj-eau" />
      <i className="uj-noir" />
      {BANC.map(([x, y, s, t, d, p], i) => (
        <div key={i} className="uj-place" style={{ left: `${x}em`, top: `${y}em`, "--p": p } as CSSProperties}>
          <div className="uj-monte" style={{ "--s": s, animationDuration: `${t}s`, animationDelay: `${d}s` } as CSSProperties}>
            <i className="uj-halo" />
            <i className="uj-meduse" style={{ "--b": `${(2.1 + s).toFixed(2)}s` } as CSSProperties} />
          </div>
        </div>
      ))}
      <div className="uj-grande">
        <i className="uj-halo" />
        <i className="uj-meduse" style={{ "--b": "2.6s" } as CSSProperties} />
      </div>
      <div className="uj-nom">
        <b className="fr-line" style={{ fontSize: fit(card.name, 2.5, 12, 1.15) }}>
          {card.name}
        </b>
        <span className="fr-line">{card.anime || "—"}</span>
        <small>
          {rankTxt(card.rank)}
          <i>
            {Array.from({ length: 7 }, (_, i) => (
              <u key={i} data-on={i < day ? "" : undefined} />
            ))}
          </i>
          {day}00 m
        </small>
      </div>
    </div>
  );
}
