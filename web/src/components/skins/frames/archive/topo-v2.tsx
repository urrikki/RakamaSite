import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./topo-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Releve topographique » (id timbre), version du 2026-12-13.
// Consigne d'Urrikki : « on voit trop la carte, on devrait juste voir le
// personnage qui devient la carte ». Rien autour.
// La phrase : le perso est le terrain. Ses clairs sont les hauteurs, ses
// sombres les vallees : courbes de niveau, teintes d'altitude et relief ombre
// sortent de l'image elle-meme (filtre tp-topo), sur toute la carte.
// Les codes d'une carte IGN, poses sur le terrain et non autour : le nom en
// capitales espacees comme un nom de massif, l'anime en italique bleu comme un
// nom de riviere, le rang en point cote, le jour en numero de feuille, une
// petite fleche du nord et une echelle.
// Animation : a l'arrivee, la photo devient la carte ; un point rouge « vous
// etes ici » bat. A la souris, on passe en vue satellite : la photo revient.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Croix du quadrillage kilometrique, et leurs reperes sur le bord */
const GRID = (() => {
  let d = "";
  for (let x = 22; x < 220; x += 44) for (let y = 30.5; y < 300; y += 44) d += `M${x - 3} ${y} h6 M${x} ${y - 3} v6 `;
  return d;
})();
const TICKS = [22, 66, 110, 154, 198].map((x, i) => ({ x, n: 412 + i }));

const LEVELS = (n: number) => Array.from({ length: n }, (_, i) => (i / (n - 1)).toFixed(3)).join(" ");

export function TopoDefs(): ReactElement {
  return (
    <filter id="tp-topo" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      {/* Altitude = luminance lissee */}
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
      <feGaussianBlur in="lum" stdDeviation="3" result="soft" />
      {/* Courbes de niveau : 10 paliers, un trait d'un seul cote du palier */}
      <feComponentTransfer in="soft" result="steps">
        <feFuncR type="discrete" tableValues={LEVELS(10)} />
        <feFuncG type="discrete" tableValues={LEVELS(10)} />
        <feFuncB type="discrete" tableValues={LEVELS(10)} />
      </feComponentTransfer>
      <feConvolveMatrix in="steps" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
      <feColorMatrix in="e1" type="matrix" values="0 0 0 0 0.48  0 0 0 0 0.29  0 0 0 0 0.13  1.5 0 0 0 0" result="lines" />
      {/* Relief ombre, eclaire du nord-ouest */}
      <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="height" />
      <feDiffuseLighting in="height" surfaceScale="5" diffuseConstant="1.1" lightingColor="#fff" result="shade">
        <feDistantLight azimuth="315" elevation="48" />
      </feDiffuseLighting>
      {/* Teintes d'altitude : vert dans les creux, ocre puis blanc sur les hauteurs */}
      <feComponentTransfer in="steps" result="hyps">
        <feFuncR type="table" tableValues="0.64 0.74 0.86 0.93 0.97 0.99 1" />
        <feFuncG type="table" tableValues="0.76 0.82 0.87 0.88 0.86 0.91 0.99" />
        <feFuncB type="table" tableValues="0.6 0.6 0.62 0.62 0.66 0.8 0.96" />
      </feComponentTransfer>
      {/* L'image, en encres de carte, garde ses traits */}
      <feColorMatrix in="SourceGraphic" type="saturate" values="0.72" result="desat" />
      <feComponentTransfer in="desat" result="ink">
        <feFuncR type="linear" slope="0.88" intercept="0.08" />
        <feFuncG type="linear" slope="0.87" intercept="0.08" />
        <feFuncB type="linear" slope="0.84" intercept="0.07" />
      </feComponentTransfer>
      <feBlend in="ink" in2="hyps" mode="multiply" result="tint" />
      <feComposite in="tint" in2="ink" operator="arithmetic" k2="0.75" k3="0.25" result="map0" />
      <feBlend in="map0" in2="shade" mode="multiply" result="shaded" />
      <feComposite in="shaded" in2="map0" operator="arithmetic" k2="0.5" k3="0.5" result="map" />
      <feMerge>
        <feMergeNode in="map" />
        <feMergeNode in="lines" />
      </feMerge>
    </filter>
  );
}

export function Topo({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-tp">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Win x={0} y={0} w={220} h={307} className="tp-map">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Ecritures de la carte, posees sur le terrain */}
      <Layer className="tp-marks">
        <path d={GRID} className="tp-grid" />
        {TICKS.map((k) => (
          <text key={k.x} x={k.x} y="303.4" textAnchor="middle" className="tp-tick">
            {k.n}
          </text>
        ))}
        {/* Point cote : le rang */}
        <path d="M22 26.6 l4 6.6 h-8 Z" className="tp-ink" />
        <circle cx="22" cy="31" r="5.6" className="tp-here" />
        <text x="30.6" y="33.6" className="tp-spot">
          {rank}
        </text>
        {/* Nord et numero de feuille */}
        <path d="M199 34 L203.6 20 L208.2 34 L203.6 30.6 Z" className="tp-ink" />
        <text x="203.6" y="17.4" textAnchor="middle" className="tp-north">
          N
        </text>
        <text x="194" y="30" textAnchor="end" className="tp-sheet">
          FEUILLE {day}
        </text>
        {/* Echelle */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={140 + i * 15} y="296" width="15" height="2.8" className={i % 2 ? "tp-bar-w" : "tp-ink"} />
        ))}
        <rect x="140" y="296" width="60" height="2.8" fill="none" className="tp-bar-line" />
        <text x="140" y="293" className="tp-scale">
          0
        </text>
        <text x="200" y="293" textAnchor="end" className="tp-scale">
          500 m
        </text>
      </Layer>

      <div className="tp-name fr-line" style={{ fontSize: fit(card.name, 1.6, 12, 0.95) }}>
        {card.name}
      </div>
      <div className="tp-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
