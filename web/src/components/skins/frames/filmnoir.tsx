import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./filmnoir.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Film noir » (id manga), version 1 du 2026-12-10.
// Remplace le Samourai, qu'aucune version n'a fait aimer.
// Theme : une image de film noir des annees 1940, une nuit de pluie.
// Emotion : le mystere, la solitude d'un bureau eteint.
// Elements qui vont ensemble :
//   - la pellicule : l'image en noir et blanc contraste, grain, rayure et
//     poussieres, leger papillotement du projecteur, coins assombris ;
//   - la lumiere de la rue a travers les stores : des barres de lumiere en
//     biais sur tout le perso, le montant de la fenetre en ombre ;
//   - la pluie : son ombre coule dans les barres de lumiere (gouttes qui
//     glissent sur la vitre), des perles d'eau restent accrochees ;
//   - la fumee d'une cigarette, hors champ, qui monte dans la lumiere ;
//   - le titre du film : le nom en grandes lettres penchees, l'anime en
//     generique (« d'apres »), le rang en visa de controle.
// Animation : toutes les 10 s, les phares d'une voiture qui passe
// balaient les stores ; la pluie coule, la fumee monte, la pellicule
// tremble. Les stores suivent un peu la souris (la lampe bouge).
// L'image couvre toute la carte, sans fenetre.
// Ancienne version de la semaine : frames/archive/samourai-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);

/** Stores : periode, hauteur d'une barre de lumiere, pente (vers le bas a droite) */
const PERIOD = 15;
const LIGHT = 9.2;
const SLOPE = 0.2;
const XA = -40;
const XB = 260;

/** Barres de lumiere, elargies (g > 0) ou retrecies (g < 0) pour adoucir les bords */
function bands(g: number): string {
  let d = "";
  for (let y = -84; y < 330; y += PERIOD) {
    const drop = SLOPE * (XB - XA);
    d += `M${XA} ${f2(y - g)} L${XB} ${f2(y + drop - g)} L${XB} ${f2(y + drop + LIGHT + g)} L${XA} ${f2(y + LIGHT + g)} Z `;
  }
  return d.trim();
}
/** Ombre de la piece : grand rectangle (deborde pour la parallaxe) moins les barres */
const ROOM = "M-40 -20 H260 V330 H-40 Z";
const SHADES = [bands(1.3), bands(0.4), bands(-0.6)];
/** Tache de lumiere de la fenetre : bords de la fenetre en biais, bas qui suit les lames */
const PATCH = "M38 -30 L238 -30 L200.4 278.1 L1.6 238.3 Z";
const PATCH_SOFT = "M35 -30 L241 -30 L203.4 278.7 L-1.4 237.7 Z";
/** Montant de la fenetre, projete en biais */
const MULLION = "M184 -20 L192 -20 L170 330 L162 330 Z";

/** Gouttes qui glissent (ombres dans la lumiere) */
const DROPS = (() => {
  const r = rng(1944);
  return Array.from({ length: 20 }, (_, i) => ({
    x: 8 + r() * 204,
    y: 6 + r() * 210,
    len: 3 + r() * 5,
    dist: 30 + r() * 46,
    t: 4.5 + r() * 4.5,
    delay: -(i * 0.71 + r() * 3),
  }));
})();
/** Perles d'eau accrochees a la vitre */
const BEADS = (() => {
  const r = rng(1946);
  return Array.from(
    { length: 46 },
    () => [4 + r() * 212, 4 + r() * 250, 0.45 + r() * 0.7] as const,
  );
})();

/** Fumee de cigarette, hors champ en bas a droite */
const SMOKE = [
  "M196 300 C184 280 200 262 186 242 C174 224 192 204 176 186 C164 170 180 152 166 134",
  "M206 306 C198 286 212 270 200 252 C190 236 206 220 192 204 C182 190 194 176 184 160",
  "M188 310 C180 290 194 276 182 258 C172 242 186 228 176 212 C168 198 178 184 170 170",
];

/** Poussieres de pellicule */
const DUST: [number, number, string][] = [
  [52, 64, "M0 0 q1.4 -1 2.6 0.2 q-0.6 1.6 -2 1.2 z"],
  [168, 118, "M0 0 q2 0.4 1.6 1.8 q-1.6 0.4 -1.6 -1.8 z"],
  [92, 214, "M0 0 c1 -0.6 3 0.4 4.4 1.6"],
  [30, 160, "M0 0 q1 -1.2 1.8 0 q-0.4 1 -1.8 0 z"],
];

/** Grain de pellicule, rendu une fois en image */
const GRAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.6 -0.55'/></filter><rect width='90' height='90' filter='url(#n)'/></svg>",
)}`;

export function FilmNoirDefs(): ReactElement {
  return (
    <>
      <clipPath id="fn-patch">
        <path d={PATCH} />
      </clipPath>
      <clipPath id="fn-bands">
        <path d={bands(0)} />
      </clipPath>
      <pattern
        id="fn-grain"
        width="34"
        height="34"
        patternUnits="userSpaceOnUse"
      >
        <image href={GRAIN} width="34" height="34" />
      </pattern>
      <radialGradient id="fn-vig" cx="0.5" cy="0.42" r="0.78">
        <Stops
          s={[
            [0, "rgba(0,0,0,0)"],
            [0.55, "rgba(0,0,0,0)"],
            [0.8, "rgba(0,0,0,0.35)"],
            [1, "rgba(0,0,0,0.82)"],
          ]}
        />
      </radialGradient>
      <linearGradient
        id="fn-foot"
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1="196"
        x2="0"
        y2="307"
      >
        <Stops
          s={[
            [0, "rgba(2,3,5,0)"],
            [0.4, "rgba(2,3,5,0.55)"],
            [0.7, "rgba(2,3,5,0.84)"],
            [1, "rgba(2,3,5,0.94)"],
          ]}
        />
      </linearGradient>
      <linearGradient
        id="fn-beam"
        gradientUnits="userSpaceOnUse"
        x1="-70"
        y1="0"
        x2="70"
        y2="0"
      >
        <Stops
          s={[
            [0, "rgba(255,255,255,0)"],
            [0.35, "rgba(240,244,255,0.35)"],
            [0.5, "rgba(255,255,255,0.75)"],
            [0.65, "rgba(240,244,255,0.35)"],
            [1, "rgba(255,255,255,0)"],
          ]}
        />
      </linearGradient>
      <linearGradient
        id="fn-smoke"
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1="320"
        x2="0"
        y2="150"
      >
        <Stops
          s={[
            [0, "rgba(220,224,230,0)"],
            [0.25, "rgba(220,224,230,0.55)"],
            [0.7, "rgba(220,224,230,0.3)"],
            [1, "rgba(220,224,230,0)"],
          ]}
        />
      </linearGradient>
    </>
  );
}

export function FilmNoir({ card }: P) {
  const visa = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-fn">
      <Win x={0} y={0} w={220} h={307}>
        <img
          src={card.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </Win>

      {/* Nuit : argent froid */}
      <Layer className="fn-tone">
        <rect width="220" height="307" fill="#a7b4c4" />
      </Layer>

      {/* Ombre de la piece hors de la tache de lumiere, puis lames des stores
          et montant dans la tache ; bords adoucis en plusieurs passes */}
      <Layer className="fn-par fn-shade">
        <path
          d={`${ROOM} ${PATCH_SOFT}`}
          fillRule="evenodd"
          fill="#04060a"
          opacity="0.4"
        />
        <path
          d={`${ROOM} ${PATCH}`}
          fillRule="evenodd"
          fill="#04060a"
          opacity="0.4"
        />
        <g clipPath="url(#fn-patch)">
          {SHADES.map((b, i) => (
            <path
              key={i}
              d={`${ROOM} ${b}`}
              fillRule="evenodd"
              fill="#04060a"
              opacity="0.27"
            />
          ))}
          <path d={MULLION} fill="#04060a" opacity="0.5" />
        </g>
      </Layer>

      {/* Pluie : son ombre coule dans les barres de lumiere */}
      <Layer className="fn-par fn-rain">
        <g clipPath="url(#fn-patch)">
          <g clipPath="url(#fn-bands)">
            {BEADS.map(([x, y, r], i) => (
              <circle
                key={i}
                cx={f2(x)}
                cy={f2(y)}
                r={f2(r * 0.8)}
                fill="#04060a"
                opacity="0.2"
              />
            ))}
            {DROPS.map((d, i) => (
              <g
                key={i}
                className="fn-drop"
                style={
                  {
                    "--dist": `${f2(d.dist)}px`,
                    animationDuration: `${f2(d.t)}s`,
                    animationDelay: `${f2(d.delay)}s`,
                  } as CSSProperties
                }
              >
                <path
                  d={`M${f2(d.x)} ${f2(d.y)} v${f2(d.len)}`}
                  stroke="#04060a"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  opacity="0.4"
                />
                <circle
                  cx={f2(d.x)}
                  cy={f2(d.y + d.len)}
                  r="1"
                  fill="#04060a"
                  opacity="0.5"
                />
              </g>
            ))}
          </g>
        </g>
      </Layer>

      {/* Phares d'une voiture qui passe : la lumiere balaie les stores */}
      <Layer className="fn-par fn-sweep">
        <g clipPath="url(#fn-patch)">
          <g clipPath="url(#fn-bands)">
            <rect
              className="fn-beam"
              x="-70"
              y="-20"
              width="140"
              height="350"
              fill="url(#fn-beam)"
            />
          </g>
        </g>
      </Layer>

      {/* Fumee qui monte dans la lumiere */}
      <Layer className="fn-smokes">
        {SMOKE.map((d, i) => (
          <g
            key={i}
            className="fn-smoke"
            style={{ animationDelay: `${-i * 3.4}s` } as CSSProperties}
          >
            <path
              d={d}
              fill="none"
              stroke="url(#fn-smoke)"
              strokeWidth="9"
              strokeLinecap="round"
              opacity="0.22"
            />
            <path
              d={d}
              fill="none"
              stroke="url(#fn-smoke)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>
        ))}
      </Layer>

      {/* Pellicule : pied sombre pour le titre, coins, grain, rayure, poussieres */}
      <Layer className="fn-film">
        <rect width="220" height="307" fill="url(#fn-foot)" />
        <rect width="220" height="307" fill="url(#fn-vig)" />
        <path
          className="fn-scratch"
          d="M0 -4 V311"
          stroke="#f4f2ec"
          strokeWidth="0.45"
        />
        {DUST.map(([x, y, d], i) => (
          <path
            key={i}
            className="fn-dust"
            d={d}
            transform={`translate(${x} ${y})`}
            fill={d.includes("c") ? "none" : "#0a0a0a"}
            stroke={d.includes("c") ? "#0a0a0a" : "none"}
            strokeWidth="0.5"
            style={{ animationDelay: `${-i * 1.37}s` } as CSSProperties}
          />
        ))}
        <rect className="fn-flick" width="220" height="307" fill="#fff" />
      </Layer>
      <Layer className="fn-grainl">
        <rect
          className="fn-grain"
          x="-34"
          y="-34"
          width="288"
          height="375"
          fill="url(#fn-grain)"
        />
      </Layer>

      {/* Titre du film */}
      <div
        className="fn-title fr-line"
        style={{ fontSize: fit(card.name, 2.05, 11, 0.95) }}
      >
        {card.name}
      </div>
      <div className="fn-credit fr-line">d’après {card.anime || "—"}</div>
      <div className="fn-visa" title="Rang de favori AniList">
        Visa n° {visa}
      </div>
    </div>
  );
}
