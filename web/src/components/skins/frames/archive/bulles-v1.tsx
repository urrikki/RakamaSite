import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./bulles-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Bulles de savon » (id vinyle), version du 2026-12-11.
// Remplace la Montgolfiere (archivee dans frames/archive/).
// Le perso dans un nuage de bulles de savon, lumiere douce de fin d'ete.
// Chaque bulle est un film mince : un bord irise (degrade conique masque
// en anneau, qui tourne lentement comme le savon qui coule), deux reflets
// de fenetre, presque rien au centre. Les bulles flottent sur les bords et
// en bas, loin du visage ; la plus petite porte le rang. Le nom est ecrit
// en lettres rondes sous les bulles.
// Animation : a l'apparition, les bulles sont soufflees depuis le coin bas
// gauche ; ensuite elles derivent et ondulent, et toutes les 8 s l'une
// d'elles eclate en gouttelettes puis se reforme. Les bulles suivent un peu
// la souris, chacune selon sa profondeur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Bulles : x, y (centre, % de la carte), taille (em), profondeur (parallaxe), dephasage */
const BUBBLES = [
  { x: 12, y: 18, s: 4.2, z: 0.6, t: 0 },
  { x: 8, y: 56, s: 6.4, z: 1, t: -3 },
  { x: 90, y: 46, s: 5.2, z: 0.8, t: -5 },
  { x: 88, y: 76, s: 3, z: 0.5, t: -1.5 },
  { x: 28, y: 74, s: 2.2, z: 0.4, t: -6 },
  { x: 94, y: 22, s: 2.4, z: 0.45, t: -2 },
  { x: 70, y: 62, s: 4.6, z: 0.9, t: -4, pop: true },
];

export function BullesDefs(): ReactElement {
  return <></>;
}

export function Bulles({ card }: P) {
  return (
    <div className="sk sk-bs">
      <Win x={0} y={0} w={220} h={307} className="bs-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bs-light" />
      {BUBBLES.map((b, i) => (
        <div
          key={i}
          className={b.pop ? "bs-slot bs-pop" : "bs-slot"}
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              "--bs-s": `${b.s}em`,
              "--bs-z": b.z,
              "--bs-t": `${b.t}s`,
              "--bs-i": `${0.15 + i * 0.12}s`,
            } as CSSProperties
          }
        >
          <i className="bs-b" />
          {b.pop && (
            <span className="bs-drops">
              {Array.from({ length: 8 }, (_, k) => (
                <i key={k} style={{ rotate: `${k * 45 + 10}deg` } as CSSProperties} />
              ))}
            </span>
          )}
        </div>
      ))}
      {/* La bulle du rang */}
      <div className="bs-slot bs-rank" style={{ left: "84%", top: "8.5%", "--bs-s": "3.6em", "--bs-z": 0.7, "--bs-t": "-2.5s", "--bs-i": "1s" } as CSSProperties}>
        <i className="bs-b" />
        <b>{rankTxt(card.rank)}</b>
      </div>
      <div className="bs-title">
        <div className="bs-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1.1) }}>
          {card.name}
        </div>
        <div className="bs-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
