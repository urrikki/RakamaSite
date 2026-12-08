import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Foret d'automne » (id thanksgiving), version 6 « herbier » du
// 2026-12-08. Composition legere et asymetrique, propre a cette carte :
//   - l'image couvre toute la carte et reste nue (aucun decor en haut) ;
//   - en bas a gauche, une etiquette d'herbier en papier, un peu penchee,
//     collee par un ruban adhesif : numero du specimen (rang), nom ecrit
//     a la main, anime, « recolte le jour N » tape a la machine ;
//   - a cote, une feuille d'erable sechee scotchee, que le courant d'air
//     souleve doucement (seule animation).
// Les versions precedentes : frames/archive/automne-v1.tsx et l'historique git.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);

/** Feuille d'erable centree sur (0, 0), tige vers le bas, environ 20 u */
const MAPLE = (() => {
  const P: [number, number][] = [
    [-150, 2.4], [-122, 5.4], [-106, 6.8], [-93, 4.8], [-79, 3.8], [-64, 7.6], [-52, 9.2], [-40, 6.8], [-27, 4.6],
    [-13, 7.8], [0, 10.2], [13, 7.8], [27, 4.6], [40, 6.8], [52, 9.2], [64, 7.6], [79, 3.8], [93, 4.8], [106, 6.8],
    [122, 5.4], [150, 2.4],
  ];
  const pts = P.map(([a, r]) => {
    const t = (a * Math.PI) / 180;
    return `${f2(r * Math.sin(t))} ${f2(-r * Math.cos(t))}`;
  });
  return `M${pts.join(" L")} L0.5 3.4 L0.7 10 L-0.7 10 L-0.5 3.4 Z`;
})();
/** Nervures principales et secondaires d'une feuille sechee */
const VEINS =
  "M0 9.6 V-9.4 M0 1.6 L7.6 -5.8 M0 1.6 L-7.6 -5.8 M0 2.6 L6.4 4.4 M0 2.6 L-6.4 4.4" +
  " M0 -4 L2.2 -6.4 M0 -4 L-2.2 -6.4 M3.6 -1.8 L4.4 -4.4 M-3.6 -1.8 L-4.4 -4.4 M3.4 3.4 L3.6 5.6 M-3.4 3.4 L-3.6 5.6";

/** Ruban adhesif aux bouts dechires, centre sur (0, 0), w x h */
function tape(w: number, h: number): string {
  const n = 5;
  const step = h / n;
  const right = Array.from({ length: n + 1 }, (_, i) => `L${f2(w / 2 + (i % 2 ? -0.9 : 0.4))} ${f2(-h / 2 + i * step)}`).join(" ");
  const left = Array.from({ length: n + 1 }, (_, i) => `L${f2(-w / 2 + (i % 2 ? 0.9 : -0.4))} ${f2(h / 2 - i * step)}`).join(" ");
  return `M${f2(-w / 2)} ${f2(-h / 2)} ${right} ${left} Z`;
}
const TAPE_LABEL = tape(36, 10);
const TAPE_LEAF = tape(24, 8);

export function AutomneDefs(): ReactElement {
  return (
    <>
      {/* Feuille sechee : roux passe, plus sombre sur les bords */}
      <radialGradient id="ta-dry" cx="0.45" cy="0.4" r="0.65">
        <Stops s={[[0, "#d08a3c"], [0.45, "#b0601f"], [0.8, "#86401a"], [1, "#5e2a10"]]} />
      </radialGradient>
      {/* Ruban : kraft ambre translucide, visible sur le papier creme */}
      <linearGradient id="ta-tape" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(206,160,96,0.72)"], [0.5, "rgba(190,140,78,0.62)"], [1, "rgba(206,160,96,0.72)"]]} />
      </linearGradient>
      <symbol id="ta-dryleaf" viewBox="-12 -12 24 24" overflow="visible">
        <path d={MAPLE} fill="#000" opacity="0.38" transform="translate(0.7 1)" />
        <path d={MAPLE} fill="url(#ta-dry)" stroke="#4a200a" strokeWidth="0.25" strokeLinejoin="round" />
        <path d={VEINS} fill="none" stroke="rgba(70,26,6,0.55)" strokeWidth="0.32" strokeLinecap="round" />
        <path d={VEINS} fill="none" stroke="rgba(255,214,160,0.25)" strokeWidth="0.18" strokeLinecap="round" transform="translate(-0.2 -0.2)" />
      </symbol>
      <symbol id="ta-tape-label" viewBox="-20 -6 40 12" overflow="visible">
        <path d={TAPE_LABEL} fill="url(#ta-tape)" stroke="rgba(120,90,50,0.25)" strokeWidth="0.3" />
      </symbol>
      <symbol id="ta-tape-leaf" viewBox="-14 -5 28 10" overflow="visible">
        <path d={TAPE_LEAF} fill="url(#ta-tape)" stroke="rgba(120,90,50,0.25)" strokeWidth="0.3" />
      </symbol>
    </>
  );
}

export function Automne({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const num = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-ta">
      <Win x={0} y={0} w={220} h={307} className="ta-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Feuille sechee, scotchee a droite de l'etiquette */}
      <Layer className="ta-live">
        <g transform="translate(183 260) rotate(22) scale(2.6)">
          <g className="ta-flutter">
            <use href="#ta-dryleaf" x="-12" y="-12" width="24" height="24" />
          </g>
        </g>
      </Layer>

      {/* Etiquette d'herbier */}
      <div className="ta-label">
        <div className="ta-head" title="Rang de favori AniList">
          <span>Herbier</span>
          <span>N° {num}</span>
        </div>
        <div className="ta-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15, 0.78) }}>
          {card.name}
        </div>
        <div className="ta-anime fr-line">{card.anime || "—"}</div>
        <div className="ta-foot" title={`Jour ${d} sur 7`}>
          récolté le jour {d}
        </div>
      </div>

      {/* Rubans par-dessus l'etiquette et la tige */}
      <Layer>
        <use href="#ta-tape-label" x="-20" y="-6" width="40" height="12" transform="translate(17 239) rotate(-38) scale(1.15)" />
        <use href="#ta-tape-leaf" x="-14" y="-5" width="28" height="10" transform="translate(173 284) rotate(-16) scale(1.1)" />
      </Layer>
      <i className="fr-sheen ta-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
