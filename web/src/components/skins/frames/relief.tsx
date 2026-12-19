import type { Card as CardT } from "../../../types";
import { Layer, Win, rankTxt, starPts } from "./kit";
import "./relief.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Séance en relief » (id synthwave, fin juin : la fete du cinema),
// version 1 du 2026-12-19. Remplace Heure doree (2/1 : une lumiere posee sur
// l'image).
// Lecon du 19/12 : un format reconnu en une seconde, qui transforme l'image.
// Ici le film en relief des annees 50 : l'image dedoublee en rouge et cyan,
// et les lunettes de carton qu'on met pour que tout sorte de l'ecran.
// Planche de tendance : decalage rouge et cyan, lunettes en carton, affiche
// de serie B, titre en lettres extrudees qui foncent sur le spectateur,
// accroche exageree, etoile « EN 3D », bande noire.
// Construction :
//   - l'image en deux encres de lumiere (rouge, cyan) ajoutees l'une a
//     l'autre, decalees de --ux-d : a zero, l'image retrouve ses couleurs ;
//   - le titre : le nom, extrude, en biais, dedouble lui aussi ;
//   - en haut l'accroche du jour et l'etoile 3D ;
//   - les lunettes, geantes, vues de l'interieur.
// Animations :
//   - boucle de 12 s : l'image vibre dedoublee, les lunettes descendent,
//     tout devient net et avance vers nous, puis elles repartent ;
//   - survol : lunettes mises, le perso et le titre glissent l'un devant
//     l'autre avec la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function ReliefDefs() {
  return (
    <>
      <filter id="ux-red" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
      </filter>
      <filter id="ux-cyan" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
      </filter>
      <linearGradient id="ux-fire" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff7c2" />
        <stop offset="0.4" stopColor="#ffd81f" />
        <stop offset="1" stopColor="#ff7a12" />
      </linearGradient>
    </>
  );
}

const TAGS = [
  "IL SORT DE L'ÉCRAN !",
  "ACCROCHEZ-VOUS À VOS SIÈGES !",
  "PLUS PRÈS QUE JAMAIS !",
  "NE TENDEZ PAS LA MAIN !",
  "VOUS ALLEZ RECULER !",
  "LA SALLE EN TREMBLE ENCORE !",
  "DERNIÈRE SÉANCE !",
];

/** Un mot extrude : couches sombres empilees, puis la face */
function Solid({ s, y, w, fs }: { s: string; y: number; w: number; fs: number }) {
  const p = { x: 110, textAnchor: "middle" as const, textLength: w, lengthAdjust: "spacingAndGlyphs" as const, fontSize: fs };
  return (
    <g transform={`translate(0 ${y})`}>
      {Array.from({ length: 9 }, (_, i) => (
        <text key={i} {...p} fill={i < 2 ? "#2a0306" : "#a30f16"} stroke={i < 2 ? "#2a0306" : "#a30f16"} strokeWidth="2" transform={`translate(${((9 - i) * -0.75).toFixed(2)} ${((9 - i) * 0.85).toFixed(2)})`}>
          {s}
        </text>
      ))}
      <text {...p} fill="url(#ux-fire)" stroke="#2a0306" strokeWidth="1.6">
        {s}
      </text>
    </g>
  );
}

export function Relief({ card, day }: P) {
  const words = card.name.toUpperCase().split(" ");
  const lines = words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : words;
  const fit2 = (s: string, max: number) => {
    const w = Math.min(max, s.length * 30);
    return { w, fs: Math.min(50, (w / s.length) * 2.15) };
  };
  const b = fit2(lines[lines.length - 1], 190);
  const a = lines.length > 1 ? fit2(lines[0], 128) : null;
  const ya = 268;
  return (
    <div className="sk sk-ux">
      <div className="ux-screen">
        <Win x={0} y={0} w={220} h={307} className="ux-r">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Win x={0} y={0} w={220} h={307} className="ux-c">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="ux-night" />
      <Layer className="ux-title">
        <g transform="rotate(-5 110 262)">
          {a && <Solid s={lines[0]} y={ya - b.fs * 0.82 + 3} w={a.w} fs={Math.min(a.fs, 32)} />}
          <Solid s={lines[lines.length - 1]} y={ya + 5} w={b.w} fs={b.fs} />
        </g>
      </Layer>
      <div className="ux-bill fr-line">
        {card.anime || "—"} · {rankTxt(card.rank)} au box-office · séance {day}/7
      </div>
      <div className="ux-tag">{TAGS[(day - 1) % 7]}</div>
      <div className="ux-star">
        <svg viewBox="0 0 100 100" aria-hidden>
          <polygon points={starPts(50, 50, 16, 49, 37)} fill="#19c8e0" transform="translate(3 2)" />
          <polygon points={starPts(50, 50, 16, 49, 37)} fill="#e8141f" />
        </svg>
        <span>
          EN<b>3D</b>
        </span>
      </div>
      <svg className="ux-glasses" viewBox="0 0 440 420" aria-hidden>
        <path
          fillRule="evenodd"
          d="M-60 -40 H500 V470 H-60 Z M22 60 Q22 34 48 34 H182 Q204 34 204 60 V330 Q204 384 150 384 H70 Q22 384 22 330 Z M236 60 Q236 34 258 34 H392 Q418 34 418 60 V330 Q418 384 370 384 H290 Q236 384 236 330 Z"
          fill="#f4efe2"
        />
        <path
          d="M22 60 Q22 34 48 34 H182 Q204 34 204 60 V330 Q204 384 150 384 H70 Q22 384 22 330 Z"
          fill="rgba(235,20,40,0.3)"
          stroke="#c9bfa6"
          strokeWidth="5"
        />
        <path
          d="M236 60 Q236 34 258 34 H392 Q418 34 418 60 V330 Q418 384 370 384 H290 Q236 384 236 330 Z"
          fill="rgba(0,200,230,0.3)"
          stroke="#c9bfa6"
          strokeWidth="5"
        />
        <text x="220" y="20" textAnchor="middle" fontSize="17">
          LUNETTES RAKAMA-SCOPE
        </text>
      </svg>
    </div>
  );
}
