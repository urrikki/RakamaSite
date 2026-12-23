import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./carpes.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Bassin aux carpes » (id fete-de-la-musique, premier jour de l'ete),
// 2026-12-23. Remplace Puissance max (une aura posee sur l'image).
// Phrase : penche au-dessus d'un bassin de jardin japonais, l'eau est trouble ;
// une goutte tombe, les ronds s'ecartent, l'eau se calme et le reflet du perso
// devient net, entoure de carpes koi.
// Planche de tendance : eau noire et verte, carpes orange, or et tachetees,
// nenuphars, lotus rose, ronds dans l'eau, petales, soleil d'ete, pinceau.
// Jour = petales de lotus poses sur l'eau. Nom au pinceau.
// Carpes (douze poses), lotus et feuilles : vrais rendus 3D (carpe-*.webp).
// Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** pelage, rayons de l'ellipse, taille, duree, retard, sens */
const BANC: [number, number, number, number, number, number, 1 | -1][] = [
  [0, 9.6, 12.2, 1, 19, -2, 1],
  [2, 10.6, 11.8, 1.12, 23, -14, -1],
  [1, 9, 12.6, 0.85, 21, -12, 1],
  [0, 11.2, 10.8, 0.72, 17, -7, -1],
];
/** x, y, taille, angle, fleur */
const FEUILLES: [number, number, number, number, boolean][] = [
  [-3.2, -3.4, 9.4, 150, false],
  [4.6, -3.6, 5.6, 210, false],
  [-3.6, 3.4, 4.6, 100, false],
  [15.6, 22.6, 9, -30, false],
  [19.8, 20.2, 4.6, 20, false],
  [-0.9, -1.3, 6.6, 20, true],
  [16.8, 24.4, 5.4, 60, true],
];

export function CarpesDefs() {
  return (
    <filter id="yq-trouble" x="-0.05" y="-0.05" width="1.1" height="1.1" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.014 0.03" numOctaves="2" seed="9" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="62" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function Carpes({ card, day }: P) {
  const img = <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="sk sk-yq">
      <Win x={0} y={0} w={220} h={307} className="yq-img">
        {img}
      </Win>
      <Win x={0} y={0} w={220} h={307} className="yq-trouble">
        {img}
      </Win>
      <i className="yq-fond" />
      {BANC.map(([p, rx, ry, s, t, d, sens], i) => (
        <div key={i} className="yq-carpe" style={{ offsetPath: `ellipse(${rx}em ${ry}em at 50% 39%)`, animationDuration: `${t}s`, animationDelay: `${d}s`, animationDirection: sens < 0 ? "reverse" : undefined, offsetRotate: sens < 0 ? "auto -90deg" : "auto 90deg", "--s": s, "--b": `${(1 + s * 0.5).toFixed(2)}s` } as CSSProperties}>
          <i className={`yq-ombre yq-p${p}`} />
          <i className={`yq-corps yq-p${p}`} />
        </div>
      ))}
      <i className="yq-eau" />
      {[0, 1, 2].map((i) => (
        <i key={i} className="yq-rond" style={{ animationDelay: `${i * 0.42}s` }} />
      ))}
      {FEUILLES.map(([x, y, w, a, f], i) => (
        <i key={i} className={f ? "yq-lotus" : "yq-feuille"} style={{ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${w}em`, rotate: `${a}deg`, animationDelay: `${-i * 1.7}s` }} />
      ))}
      <div className="yq-nom">
        <b className="fr-line" style={{ fontSize: fit(card.name, 2.5, 12, 1.2) }}>
          {card.name}
        </b>
        <span className="fr-line">{card.anime || "—"}</span>
        <small>
          <em>{rankTxt(card.rank)}</em>
          {Array.from({ length: 7 }, (_, i) => (
            <u key={i} data-on={i < day ? "" : undefined} style={{ rotate: `${(i * 53) % 90}deg` }} />
          ))}
        </small>
      </div>
    </div>
  );
}
