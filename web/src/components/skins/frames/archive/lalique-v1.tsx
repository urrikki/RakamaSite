import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./lalique-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Verre de Lalique » (id annees-folles), version du 2026-12-12.
// Remplace l'Orient-Express (archive dans frames/archive/).
// La carte est une plaque de verre opalescent moule-presse des annees 1920.
// Le perso y est en bas-relief : un filtre lit la luminance comme une
// hauteur et l'eclaire (lumiere diffuse puis speculaire), sur une rampe de
// verre laiteux, bleu dans l'epaisseur et creme sur les aretes. Des plumes
// de paon montent des deux coins du bas ; dessinees en gris dans la meme
// image, elles passent par le meme filtre et sont donc pressees dans le
// meme verre. Nom en verre poli, rang entre deux filets.
// Animation : Lalique eclairait ses pieces par en dessous avec des filtres
// de couleur. A l'apparition la plaque eteinte s'allume depuis le socle ;
// ensuite la lampe passe lentement de l'ambre au rose puis au vert d'eau.
// Au survol, un reflet opalin suit la souris sur le relief.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Depoli a l'acide : grain tres fin */
const FROST = dataSvg(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='f' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='8' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.6 -0.62'/></filter><rect width='160' height='160' filter='url(#f)'/></svg>",
);

/** Eventail de plumes depuis le coin bas gauche : angle (deg), longueur */
const FEATHERS: [number, number][] = [
  [66, 88],
  [50, 98],
  [34, 110],
  [18, 122],
  [3, 134],
];

/** Plume de paon vers le haut, base en (0, 0), oeil au bout. En gris : c'est une carte de hauteur */
function Feather({ l }: { l: number }) {
  let barbs = "";
  for (let t = l * 0.3; t < l + 11; t += 2.9) {
    const k = (t - l * 0.3) / (l * 0.7 + 11);
    const w = 4 + 11 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.72);
    barbs += `M0 ${-t}q${-w * 0.5} ${-2} ${-w} ${-8}M0 ${-t}q${w * 0.5} ${-2} ${w} ${-8}`;
  }
  return (
    <g fill="none" strokeLinecap="round">
      <ellipse cy={-l} rx="17" ry="21" fill="#1c1c1c" opacity="0.55" />
      <path d={barbs} stroke="#202020" strokeWidth="2.6" opacity="0.6" />
      <path d={barbs} stroke="#c4c4c4" strokeWidth="1.15" />
      <path d={`M0 0V${-l + 10}`} stroke="#f2f2f2" strokeWidth="1.9" />
      <ellipse cy={-l} rx="10.6" ry="13.4" fill="#9c9c9c" stroke="#ffffff" strokeWidth="1.5" />
      <ellipse cy={-l + 1.4} rx="7.2" ry="9" fill="#3c3c3c" />
      <path d={`M0 ${-l + 8.4}C-5 ${-l + 5} -5.4 ${-l - 1.6} -2.2 ${-l - 2.4}C-0.8 ${-l - 2.6} 0 ${-l - 1.2} 0 ${-l - 0.4}C0 ${-l - 1.2} 0.8 ${-l - 2.6} 2.2 ${-l - 2.4}C5.4 ${-l - 1.6} 5 ${-l + 5} 0 ${-l + 8.4}Z`} fill="#f6f6f6" />
    </g>
  );
}

/** Verre presse ; s : echelle du relief */
function Glass({ id, s }: { id: string; s: number }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l" />
      <feColorMatrix in="l" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="h0" />
      <feGaussianBlur in="h0" stdDeviation={0.9 * s} result="h" />
      <feDiffuseLighting in="h" surfaceScale={7 * s} diffuseConstant="1.25" lightingColor="#ffffff" result="diff">
        <feDistantLight azimuth="235" elevation="52" />
      </feDiffuseLighting>
      <feSpecularLighting in="h" surfaceScale={6 * s} specularConstant="0.75" specularExponent="22" lightingColor="#fffaf0" result="spec">
        <feDistantLight azimuth="235" elevation="46" />
      </feSpecularLighting>
      <feComponentTransfer in="l" result="ramp">
        <feFuncR type="table" tableValues="0.07 0.2 0.42 0.67 0.88 0.98" />
        <feFuncG type="table" tableValues="0.15 0.36 0.6 0.8 0.93 0.97" />
        <feFuncB type="table" tableValues="0.28 0.53 0.74 0.87 0.94 0.94" />
      </feComponentTransfer>
      {/* Une trace des couleurs d'origine, comme un verre patine */}
      <feComposite in="ramp" in2="SourceGraphic" operator="arithmetic" k2="0.8" k3="0.2" result="tint" />
      <feComposite in="tint" in2="diff" operator="arithmetic" k1="0.92" k2="0.03" result="lit" />
      <feComposite in="lit" in2="spec" operator="arithmetic" k2="1" k3="0.5" result="o" />
      <feColorMatrix in="o" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" />
    </filter>
  );
}

export function LaliqueDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-vl{--vl-frost:${FROST}}`}</style>
      <Glass id="vl-glass" s={1} />
      <Glass id="vl-glass-s" s={0.62} />
      <linearGradient id="vl-sink" x1="0" y1="0" x2="0" y2="1">
        {/* Depart tres progressif : une cassure du degrade ressortirait en relief sur la joue */}
        {Array.from({ length: 13 }, (_, i) => {
          const k = i / 12;
          return <stop key={i} offset={0.54 + k * 0.4} stopColor="#202020" stopOpacity={0.88 * k * k * (3 - 2 * k)} />;
        })}
      </linearGradient>
      <symbol id="vl-paon" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#vl-sink)" />
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
            {FEATHERS.map(([a, l]) => (
              <g key={a} transform={`translate(-12 336) rotate(${a})`}>
                <Feather l={l} />
              </g>
            ))}
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Lalique({ card }: P) {
  return (
    <div className="sk sk-vl">
      <Win x={0} y={0} w={220} h={307} className="vl-plate">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <svg viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          <use href="#vl-paon" />
        </svg>
      </Win>
      <i className="vl-lamp is-amber" />
      <i className="vl-lamp is-rose" />
      <i className="vl-lamp is-aqua" />
      <i className="vl-frost" />
      <i className="vl-opal" />
      <i className="vl-off" />
      <i className="vl-bevel" />
      <div className="vl-text">
        <div className="vl-rank">
          <span>{rankTxt(card.rank)}</span>
        </div>
        <div className="vl-name fr-line" style={{ fontSize: fit(card.name, 2.15, 12, 1.15) }}>
          {card.name}
        </div>
        <div className="vl-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
