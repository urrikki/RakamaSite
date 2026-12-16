import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./vinyle-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Vinyle » (id vinyle), version du 2026-12-13. Remplace la Fete
// foraine, les Bulles de savon et la Montgolfiere (jamais plus de 2).
// La phrase : le perso est la pochette d'un 33 tours japonais, avec son obi.
// Construction A, une vraie pochette. Ses codes : l'obi (la bande de papier
// verticale qui entoure le bord gauche) avec son bandeau rouge, ses mots
// japonais, son prix en yens et son numero de catalogue ; le titre de l'album
// en haut a droite ; « STEREO » et 33 1/3 ; l'usure ronde laissee par le disque
// sur le carton ; le disque noir et son etiquette, dans la pochette.
// Le nom est l'artiste, ecrit sur l'obi ; le rang est le numero de catalogue ;
// l'anime est le titre de l'album ; le jour, la face.
// Animation : de temps en temps, la pochette glisse et le disque sort en
// tournant. A la souris, il sort et tourne tant qu'on reste dessus.
// Squelette : l'obi ferme le seul bord gauche ; le reste est l'image.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Plis du film plastique, en traits fins */
const CREASES = [
  "M30 60 C70 52 120 70 178 40",
  "M40 210 C90 200 150 226 214 196",
  "M120 150 C150 140 180 160 214 130",
  "M30 268 C60 260 80 270 110 262",
];
/** Code-barres de l'obi : epaisseurs fixes */
const BARS = [1, 0.5, 1.5, 0.5, 0.5, 1, 1.5, 0.5, 1, 0.5, 1.5, 1, 0.5, 0.5, 1];

export function VinyleDefs(): ReactElement {
  return <></>;
}

export function Vinyle({ card, day }: P) {
  const rank = rankTxt(card.rank).replace("#", "");
  const anime = card.anime || "—";
  return (
    <div className="sk sk-vy">
      {/* Le disque, dans la pochette */}
      <div className="vy-disc" aria-hidden>
        <div className="vy-spin">
          <div className="vy-label">
            <span className="vy-label-t">{anime}</span>
            <span className="vy-label-s">face {day % 2 ? "A" : "B"} · 33⅓</span>
          </div>
        </div>
      </div>

      {/* La pochette : l'image, l'usure du disque, l'obi */}
      <div className="vy-sleeve">
        <Win x={0} y={0} w={220} h={307} className="vy-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="vy-wear" />
        <Layer className="vy-print">
          <text x="189" y="16.2" textAnchor="middle" className="vy-stereo">
            STEREO
          </text>
          <rect x="166" y="8.6" width="46" height="9.6" rx="1.2" fill="none" stroke="#fff" strokeWidth="0.8" />
        </Layer>
        {/* Le film plastique et l'autocollant colle dessus */}
        <i className="vy-gloss" />
        <Layer className="vy-crease">
          {CREASES.map((d) => (
            <path key={d} d={d} />
          ))}
        </Layer>
        <div className="vy-sticker">
          <svg viewBox="-24 -24 48 48" aria-hidden>
            <circle r="23" className="vy-st-bg" />
            <circle r="20.4" className="vy-st-ring" />
            <text y="-6.4" textAnchor="middle" className="vy-st-s">
              1er pressage
            </text>
            <text y="6.8" textAnchor="middle" className="vy-st-b">
              JOUR {day}
            </text>
            <text y="14.6" textAnchor="middle" className="vy-st-s">
              33⅓ tours
            </text>
          </svg>
        </div>
        <div className="vy-album fr-line" style={{ fontSize: fit(anime, 1.15, 18, 0.8) }}>
          {anime}
        </div>
        <div className="vy-ost">original soundtrack</div>

        <div className="vy-obi">
          <div className="vy-obi-top">
            <span>限定盤</span>
          </div>
          <div className="vy-artist" style={{ fontSize: fit(card.name, 1.3, 10, 0.8) }}>
            {card.name}
          </div>
          <div className="vy-obi-jp">初回プレス</div>
          <div className="vy-price">¥2,800</div>
          <svg className="vy-bars" viewBox="0 0 20 8" preserveAspectRatio="none" aria-hidden>
            {BARS.reduce<{ x: number; el: ReactElement[] }>(
              (acc, w, i) => {
                if (i % 2 === 0) acc.el.push(<rect key={i} x={f2(acc.x)} width={f2(w)} height="8" />);
                acc.x += w + 0.35;
                return acc;
              },
              { x: 0.4, el: [] },
            ).el}
          </svg>
          <div className="vy-cat">RKM-{rank}</div>
        </div>
      </div>
    </div>
  );
}
