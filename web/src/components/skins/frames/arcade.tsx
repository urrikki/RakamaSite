import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import "./arcade.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Borne d'arcade » (id pixel) : la carte est une borne.
// Caisson laque, moulure chromee, fronton retroeclaire a ampoules,
// ecran CRT bombe ou passe le perso, panneau de commande, afficheur.
// Le caisson est dessine UNE fois (<symbol id="ar-cabinet">) dans les
// defs globaux ; les pieces animees (ampoules, manette) sont dans la carte.
// Repere : viewBox 0 0 220 307 (10 unites = 1em).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Ecran CRT : x 20-200, y 56-226, coins de 16 */
export const AR_SCREEN = "M36 56 H184 A16 16 0 0 1 200 72 V210 A16 16 0 0 1 184 226 H36 A16 16 0 0 1 20 210 V72 A16 16 0 0 1 36 56 Z";
const FULL = "M0 0 H220 V307 H0 Z";

/** Ampoules du fronton : deux rangees de 13 */
const BULBS = [13.6, 42.4].flatMap((y, row) =>
  Array.from({ length: 13 }, (_, i) => ({ x: 22 + i * 14.67, y, i: row ? 12 - i : i })),
);

const fit = (s: string, base: number, chars: number) =>
  `${Math.max(0.62, Math.min(base, (base * chars) / Math.max(1, s.length))).toFixed(2)}em`;

function Stops({ s }: { s: [number, string][] }) {
  return (
    <>
      {s.map(([o, c], i) => (
        <stop key={i} offset={o} stopColor={c} />
      ))}
    </>
  );
}

function Button({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 1.6} rx="7.6" ry="6.6" fill="#000" opacity="0.45" />
      <circle cx={x} cy={y} r="7" fill="url(#ar-chrome)" stroke="#0b0a10" strokeWidth="0.5" />
      <circle cx={x} cy={y} r="5.4" fill={fill} stroke="#0b0a10" strokeWidth="0.4" />
      <ellipse cx={x - 1.6} cy={y - 1.9} rx="2" ry="1.3" fill="#fff" opacity="0.75" />
    </g>
  );
}

/** Degrades et caisson de la borne, a monter une fois dans les defs globaux */
export function ArcadeDefs(): ReactElement {
  return (
    <>
      {/* Laque du caisson : violet noir, 7 arrets a 115 degres */}
      <linearGradient id="ar-lacquer" x1="0" y1="0.29" x2="1" y2="0.71">
        <Stops s={[[0, "#15121c"], [0.18, "#2a2436"], [0.3, "#463c5c"], [0.48, "#1d1828"], [0.66, "#332b44"], [0.84, "#120f18"], [1, "#2a2436"]]} />
      </linearGradient>
      <linearGradient id="ar-bezel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#2c2934"], [0.08, "#18161e"], [0.5, "#0e0d12"], [1, "#050407"]]} />
      </linearGradient>
      <linearGradient id="ar-chrome" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5c626e"], [0.16, "#f4f6fa"], [0.32, "#9aa1ad"], [0.5, "#ffffff"], [0.66, "#7b8290"], [0.82, "#e6e9ef"], [1, "#4d525c"]]} />
      </linearGradient>
      <radialGradient id="ar-marquee" cx="50%" cy="50%" r="70%">
        <Stops s={[[0, "#fff8e6"], [0.3, "#ffd98a"], [0.62, "#ff6aa6"], [0.9, "#7a1670"], [1, "#3c0a3c"]]} />
      </radialGradient>
      <linearGradient id="ar-panel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#5a2a7a"], [0.12, "#3a1450"], [0.55, "#26093a"], [1, "#12041c"]]} />
      </linearGradient>
      <radialGradient id="ar-ball" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#ffd0d8"], [0.35, "#ff2d55"], [0.8, "#8a0020"], [1, "#4a0010"]]} />
      </radialGradient>
      <radialGradient id="ar-b1" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#ffb3c6"], [0.5, "#ff3d6a"], [1, "#8a0a30"]]} />
      </radialGradient>
      <radialGradient id="ar-b2" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#fff4c0"], [0.5, "#ffd23f"], [1, "#9a6a00"]]} />
      </radialGradient>
      <radialGradient id="ar-b3" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#c8fbff"], [0.5, "#2ee8ff"], [1, "#0a6a80"]]} />
      </radialGradient>
      <radialGradient id="ar-bulb">
        <Stops s={[[0, "#ffffff"], [0.35, "#fff3b0"], [0.75, "#ffb03b"], [1, "#a85a00"]]} />
      </radialGradient>
      <radialGradient id="ar-halo">
        <stop offset="0" stopColor="#ffd36b" stopOpacity="0.8" />
        <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
      </radialGradient>
      {/* Decor lateral : bandes neon en diagonale */}
      <pattern id="ar-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <rect width="10" height="10" fill="#120f18" />
        <rect width="3.2" height="10" fill="#ff3fa4" />
        <rect x="5" width="1.6" height="10" fill="#2ee8ff" />
      </pattern>
      <clipPath id="ar-screen-clip">
        <path d={AR_SCREEN} />
      </clipPath>

      <symbol id="ar-cabinet" viewBox="0 0 220 307">
        {/* Caisson laque perce de l'ecran, grain */}
        <path d={`${FULL} ${AR_SCREEN}`} fillRule="evenodd" fill="url(#ar-lacquer)" />
        <path d={`${FULL} ${AR_SCREEN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Decor lateral */}
        <rect x="0" y="0" width="10" height="307" fill="url(#ar-stripes)" opacity="0.85" />
        <rect x="210" y="0" width="10" height="307" fill="url(#ar-stripes)" opacity="0.85" />
        {/* Moulure en T chromee */}
        <rect x="3.2" y="3.2" width="213.6" height="300.6" rx="9" fill="none" stroke="url(#ar-chrome)" strokeWidth="3.2" />
        <rect x="5.2" y="5.2" width="209.6" height="296.6" rx="7.4" fill="none" stroke="#000" strokeWidth="0.8" opacity="0.6" />
        <rect x="1.9" y="1.9" width="216.2" height="303.2" rx="10" fill="none" stroke="#fff" strokeWidth="0.4" opacity="0.45" />

        {/* Fronton : boitier, plexi retroeclaire, filets */}
        <rect x="10" y="7.6" width="200" height="40.8" rx="4" fill="#0d0b12" stroke="url(#ar-chrome)" strokeWidth="1.6" />
        <rect x="14" y="11.6" width="192" height="32.8" rx="2" fill="url(#ar-marquee)" />
        <rect x="14" y="11.6" width="192" height="32.8" rx="2" fill="none" stroke="#3c0a3c" strokeWidth="1.2" opacity="0.7" />
        <path d="M16 13.2 H204" stroke="#fff" strokeWidth="0.6" opacity="0.6" />

        {/* Facade de l'ecran : laque brillante, filets neon, vis */}
        <path d={`M18 50 H202 A8 8 0 0 1 210 58 V226 A8 8 0 0 1 202 234 H18 A8 8 0 0 1 10 226 V58 A8 8 0 0 1 18 50 Z ${AR_SCREEN}`} fillRule="evenodd" fill="url(#ar-bezel)" />
        <path d="M18 50.8 H202" stroke="#fff" strokeWidth="0.5" opacity="0.35" />
        <rect x="15.6" y="51.6" width="188.8" height="178.8" rx="19" fill="none" stroke="#ff3fa4" strokeWidth="0.9" opacity="0.9" />
        <rect x="13.4" y="49.4" width="193.2" height="183.2" rx="21" fill="none" stroke="#2ee8ff" strokeWidth="0.6" opacity="0.75" />
        {[
          [15.4, 55.4],
          [204.6, 55.4],
          [15.4, 228.6],
          [204.6, 228.6],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="2.3" fill="url(#ar-chrome)" stroke="#0b0a10" strokeWidth="0.4" />
            <path d={`M${x - 1.4} ${y + 0.6} L${x + 1.4} ${y - 0.6}`} stroke="#2a2a33" strokeWidth="0.55" />
          </g>
        ))}

        {/* Verre bombe du CRT : ombre interieure, reflet en arc */}
        <g clipPath="url(#ar-screen-clip)" fill="none" stroke="#000">
          <path d={AR_SCREEN} strokeWidth="14" opacity="0.16" />
          <path d={AR_SCREEN} strokeWidth="8" opacity="0.2" />
          <path d={AR_SCREEN} strokeWidth="3" opacity="0.32" />
        </g>
        <path d="M30 68 Q34 60 52 59 L128 59 Q66 64 34 104 Z" fill="#fff" opacity="0.13" />
        <path d={AR_SCREEN} fill="none" stroke="#000" strokeWidth="1.4" />

        {/* Panneau de commande en pente */}
        <path d="M6 238 H214 L218 304 H2 Z" fill="url(#ar-panel)" />
        <path d="M6 238 H214 L218 304 H2 Z" fill="url(#gth-grain)" opacity="0.1" />
        <path d="M6.4 238.7 H213.6" stroke="#fff" strokeWidth="0.9" opacity="0.4" />
        <path d="M6 238 H214" stroke="url(#ar-chrome)" strokeWidth="1.4" />
        <ellipse cx="40" cy="277" rx="13.4" ry="4.8" fill="#0b0a10" stroke="url(#ar-chrome)" strokeWidth="1.2" />
        <Button x={74} y={272} fill="url(#ar-b1)" />
        <Button x={92} y={265} fill="url(#ar-b2)" />
        <Button x={110} y={272} fill="url(#ar-b3)" />
        {/* Afficheur a LED */}
        <rect x="126" y="246" width="84" height="52" rx="3" fill="#0a0605" stroke="url(#ar-chrome)" strokeWidth="1.2" />
        <path d="M129 249 H207" stroke="#fff" strokeWidth="0.5" opacity="0.18" />
      </symbol>
    </>
  );
}

/** La borne : ecran qui s'allume, ampoules qui chassent, manette qui bouge */
export function Arcade({ card, day }: P) {
  const rank = card.rank ? `#${card.rank}` : "#5000+";
  return (
    <div className="sk sk-arcade">
      <div className="ar-screen">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <i className="ar-scan" />
      </div>
      <svg className="ar-frame" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <use href="#ar-cabinet" />
      </svg>
      <svg className="ar-live" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        {BULBS.map((b, k) => (
          <g key={k} className="ar-bulb" style={{ "--i": b.i % 3 } as CSSProperties}>
            <circle cx={b.x} cy={b.y} r="4.6" fill="url(#ar-halo)" />
            <circle cx={b.x} cy={b.y} r="2.2" fill="url(#ar-bulb)" stroke="#5a3000" strokeWidth="0.3" />
          </g>
        ))}
        <g className="ar-stick">
          <rect x="38.6" y="257" width="2.8" height="20" rx="1" fill="url(#ar-chrome)" />
          <circle cx="40" cy="255" r="7.4" fill="url(#ar-ball)" stroke="#4a0010" strokeWidth="0.4" />
          <ellipse cx="37.6" cy="252.4" rx="2.4" ry="1.6" fill="#fff" opacity="0.8" />
        </g>
      </svg>
      <i className="ar-glow" />
      <div className="ar-name">
        <span style={{ fontSize: fit(card.name, 1, 16) }}>{card.name}</span>
      </div>
      <div className="ar-led">
        <span>{card.anime}</span>
        <span>RANG {rank}</span>
        <span>CREDIT {day}</span>
      </div>
      <div className="ar-press">PRESS START</div>
      <i className="ar-sheen" />
    </div>
  );
}
