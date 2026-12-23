import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import { zoom } from "./scene";
import "./tanabata.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tanabata » (id passeport, semaine du 7 juillet : la vraie fete),
// 2026-12-23. Remplace Cahier de vacances (l'image reduite a un coloriage, 3/1).
// Phrase : la nuit du 7 juillet, on accroche un voeu a une branche de bambou
// sous la Voie lactee ; le vent retourne le papier : le voeu, c'est lui.
// Planche de tendance : bambou, bandes de papier de cinq couleurs, or, vagues
// seigaiha, Voie lactee, Orihime et Hikoboshi, vent d'ete, ficelle, pinceau.
// Le perso est peint sur le grand papier ; nom sur le bandeau bleu et or ;
// jour = etoiles allumees.
// Bambou, papiers, bandeau et ciel : vrais rendus 3D (tanabata-*.webp).
// Boucle de 17 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CAMERA = `
@keyframes vj-cam {
  0%, 7% { transform: translate3d(0, 2em, -46em); animation-timing-function: ${zoom(46, 0)}; }
  37%, 86% { transform: none; animation-timing-function: ${zoom(0.001, 46)}; }
  99%, 100% { transform: translate3d(0, 2em, -46em); }
}`;
/** x, y du haut, z, couleur, retard */
const VOEUX: [number, number, number, number, number][] = [
  [-9.5, 1, -5, 1, 0.4],
  [-15.5, -2, -9, 2, 1.7],
  [27.5, 2.5, -6, 3, 0.9],
  [33, 6, -10, 0, 2.2],
  [-1.1, -3.2, 3.4, 0, 1.1],
  [19.3, 0.6, 4, 1, 2.6],
];

export function Tanabata({ card, day }: P) {
  return (
    <div className="sk sk-vj">
      <style>{CAMERA}</style>
      <i className="vj-ciel" />
      <i className="vj-file" />
      <div className="vj-cam">
        <i className="vj-bambou vj-loin" />
        {VOEUX.map(([x, y, z, c, d], i) => (
          <i key={i} className="vj-voeu" style={{ left: `${x}em`, top: `${y}em`, "--z": `${z}em`, backgroundPositionX: `${c * 25}%`, animationDelay: `${-d}s` } as CSSProperties} />
        ))}
        <div className="vj-papier">
          <i className="vj-dos">願</i>
          <div className="vj-devant">
            <Win x={0} y={0} w={220} h={307} className="vj-img">
              <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            </Win>
            <i className="vj-nuit" />
            <div className="vj-nom">
              <b className="fr-line" style={{ fontSize: fit(card.name, 2.15, 12, 1.08) }}>
                {card.name}
              </b>
              <span className="fr-line">{card.anime || "—"}</span>
              <small>
                {rankTxt(card.rank)}
                <i>
                  {Array.from({ length: 7 }, (_, i) => (
                    <u key={i} data-on={i < day ? "" : undefined}>
                      ★
                    </u>
                  ))}
                </i>
              </small>
            </div>
          </div>
        </div>
        <i className="vj-bambou" />
        <i className="vj-bambou vj-droite" />
      </div>
    </div>
  );
}
