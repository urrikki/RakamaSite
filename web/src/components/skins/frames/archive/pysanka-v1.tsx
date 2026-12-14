import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng, starPts } from "../kit";
import { f2, type Pt } from "../trace";
import "./pysanka-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Paques, version du 2026-12-13 : il eclot d'une pysanka.
// Avis : la pysanka du 7 decembre (l'image dans un oeuf peint) avait 5 chez
// Urrikki et 2 chez Sigeir, qui n'aime pas le perso coupe dans une forme ; le
// grand oeuf du 12 « cache l'image ».
// La phrase : le perso sort d'un oeuf peint a l'ukrainienne, qui vient de
// craquer.
// Construction A : la coquille du bas reste au premier plan (le quart bas de la
// carte), le chapeau de coquille se souleve dans le coin haut droit. Tout le
// reste est l'image, libre.
// Les codes de la pysanka : bandes peintes qui suivent la courbe de l'oeuf,
// dents de loup safran sur rouge, etoiles d'Alatyr a huit branches, spirales,
// noir, rouge, safran et creme. Le nom est peint dans la bande noire ; le rang
// dans le medaillon rouge ; le jour sur le chapeau.
// Animation : la fente se dessine a l'arrivee, le chapeau toque et se souleve
// de temps en temps, des eclats de coquille tombent. A la souris, le chapeau
// se leve tout a fait.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une bande peinte : courbe qui descend un peu au milieu (l'oeuf vu d'en haut) */
const SAG = 7;
const arc = (y: number) => `M-6 ${y} Q110 ${y + SAG * 2} 226 ${y}`;
const yAt = (x: number, y: number) => {
  const t = (x + 6) / 232;
  return y + SAG * 2 * 2 * t * (1 - t);
};

/** Bord casse de la coquille du bas */
const CRACK: Pt[] = (() => {
  const r = rng(322);
  const out: Pt[] = [];
  for (let x = -6, i = 0; x <= 230; x += 9 + r() * 7, i++) out.push([x, yAt(x, 221) + (i % 2 ? -6 - r() * 5 : 3 + r() * 3)]);
  return out;
})();
const CRACK_D = `M${CRACK.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")}`;
const SHELL = `${CRACK_D} L232 320 L-12 320 Z`;

/** Dents de loup le long d'une bande */
function teeth(y0: number, h: number, n: number): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const [a, b] = [-6 + (232 * i) / n, -6 + (232 * (i + 1)) / n];
    const m = (a + b) / 2;
    d += `M${f2(a)} ${f2(yAt(a, y0 + h))} L${f2(m)} ${f2(yAt(m, y0))} L${f2(b)} ${f2(yAt(b, y0 + h))} Z `;
  }
  return d;
}
const TEETH = teeth(232, 8, 19);
const STARS = [22, 58, 162, 198].map((x) => [x, yAt(x, 278.6)] as Pt);
/** Points d'or de la bande du bas */
const DOTS = Array.from({ length: 22 }, (_, i) => {
  const x = 2 + i * 10.4;
  return [x, yAt(x, 292)] as Pt;
});

/** Chapeau de coquille, dessine pointe en haut, pivot sur son bord casse gauche */
const CAP_CRACK: Pt[] = [[-40, 20], [-30, 13], [-22, 22], [-12, 14], [-2, 23], [8, 15], [18, 24], [28, 14], [40, 21]];
const CAP = `M-40 20 C-40 -10 -22 -34 0 -34 C22 -34 40 -10 40 21 ${CAP_CRACK.slice()
  .reverse()
  .map(([x, y]) => `L${x} ${y}`)
  .join(" ")} Z`;

/** Eclats qui tombent */
const FLAKES = [
  { x: 12, d: 0, s: 1, k: "M0 0 L4 -2 L6 2 L2 4 Z" },
  { x: 86, d: 2.6, s: 0.8, k: "M0 0 L5 -1 L4 4 Z" },
  { x: 178, d: 4.4, s: 0.9, k: "M0 0 L3 -3 L6 0 L3 3 Z" },
];

export function PysankaDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pk-round" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "rgba(0,0,0,0.55)"], [0.18, "rgba(0,0,0,0.1)"], [0.42, "rgba(255,240,210,0.16)"], [0.58, "rgba(255,240,210,0.06)"], [0.84, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.6)"]]} />
      </linearGradient>
      <linearGradient id="pk-cap-round" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(255,240,210,0.3)"], [0.45, "rgba(255,240,210,0)"], [1, "rgba(0,0,0,0.5)"]]} />
      </linearGradient>
      <clipPath id="pk-shell">
        <path d={SHELL} />
      </clipPath>
      <clipPath id="pk-cap">
        <path d={CAP} />
      </clipPath>
      <path id="pk-name-path" d={arc(258)} />
      <path id="pk-anime-path" d={arc(268.6)} />
    </>
  );
}

export function Pysanka({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const size = Math.min(15.5, 300 / (card.name.length * 1.12));
  const anime = (card.anime || "—").toUpperCase();
  return (
    <div className="sk sk-pk">
      <Win x={0} y={0} w={220} h={307} className="pk-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pk-warm" />

      {/* Eclats qui tombent devant le perso */}
      {FLAKES.map((f, i) => (
        <svg key={i} className="pk-flake" viewBox="-1 -4 8 9" style={{ left: `${f.x / 2.2}%`, width: `${f.s * 0.7}em`, "--d": `${f.d}s` } as CSSProperties} aria-hidden>
          <path d={f.k} fill="#f7efe1" stroke="#1a1110" strokeWidth="0.6" />
        </svg>
      ))}

      {/* La coquille du bas, peinte en bandes */}
      <Layer className="pk-shell">
        <path d={SHELL} fill="#000" opacity="0.35" transform="translate(0 -2.4)" className="pk-drop" />
        <g clipPath="url(#pk-shell)">
          <path d={SHELL} fill="#c62828" />
          <path d={`${arc(230)} L226 242 Q110 ${242 + SAG * 2} -6 242 Z`} fill="#1a1110" />
          <path d={TEETH} fill="#f2a516" />
          <path d={`${arc(243)} L226 274 Q110 ${274 + SAG * 2} -6 274 Z`} fill="#1a1110" />
          <path d={arc(244.6)} fill="none" stroke="#f2a516" strokeWidth="0.9" />
          <path d={arc(272.2)} fill="none" stroke="#f2a516" strokeWidth="0.9" />
          <path d={`${arc(275)} L226 282 Q110 ${282 + SAG * 2} -6 282 Z`} fill="#f2a516" />
          {STARS.map(([x, y], i) => (
            <polygon key={i} points={starPts(x, y, 8, 6.6, 2.8)} fill="#c62828" stroke="#1a1110" strokeWidth="0.7" />
          ))}
          <path d={`${arc(283)} L226 330 L-6 330 Z`} fill="#1a1110" />
          {DOTS.map(([x, y], i) => (
            <circle key={i} cx={f2(x)} cy={f2(y)} r={i % 2 ? 1 : 1.7} fill="#f2a516" />
          ))}
          <path d={SHELL} fill="url(#pk-round)" />
        </g>
        {/* Le bord casse : epaisseur blanche de la coquille, fente qui se dessine */}
        <path d={CRACK_D} fill="none" stroke="#fbf5e8" strokeWidth="2.2" strokeLinejoin="round" />
        <path d={CRACK_D} fill="none" stroke="#1a1110" strokeWidth="0.7" strokeLinejoin="round" transform="translate(0 1.6)" pathLength={1} className="pk-crackline" />
        {/* Le medaillon du rang */}
        <ellipse cx="110" cy={f2(yAt(110, 279.4))} rx="21" ry="9.4" fill="#c62828" stroke="#1a1110" strokeWidth="1.2" />
        <ellipse cx="110" cy={f2(yAt(110, 279.4))} rx="18" ry="7" fill="none" stroke="#f2a516" strokeWidth="0.7" />
        <text x="110" y={f2(yAt(110, 279.4) + 3.2)} textAnchor="middle" className="pk-rank" fontSize={rank.length > 5 ? 8.4 : 9.6}>
          {rank}
        </text>
        {/* Le nom et l'anime, peints le long des bandes */}
        <text className="pk-name" fontSize={f2(size)}>
          <textPath href="#pk-name-path" startOffset="50%" textAnchor="middle">
            {card.name}
          </textPath>
        </text>
        <text className="pk-anime">
          <textPath href="#pk-anime-path" startOffset="50%" textAnchor="middle">
            {anime.length > 34 ? anime.slice(0, 32).trimEnd() + "…" : anime}
          </textPath>
        </text>
      </Layer>

      {/* Le chapeau de coquille, souleve dans le coin */}
      <svg className="pk-capbox" viewBox="-44 -38 88 66" aria-hidden>
        <g className="pk-capmove">
          <path d={CAP} fill="#000" opacity="0.3" transform="translate(1.6 3)" />
          <g clipPath="url(#pk-cap)">
            <path d={CAP} fill="#1a1110" />
            <path d="M-46 -8 Q0 -2 46 -8 L46 4 Q0 10 -46 4 Z" fill="#c62828" />
            <path d="M-46 4 Q0 10 46 4 L46 30 L-46 30 Z" fill="#f2a516" />
            {[-26, -9, 9, 26].map((x) => (
              <polygon key={x} points={starPts(x, 13, 8, 5.4, 2.3)} fill="#c62828" stroke="#1a1110" strokeWidth="0.6" />
            ))}
            <polygon points={starPts(0, -20, 8, 8, 3.4)} fill="#f2a516" stroke="#f7efe1" strokeWidth="0.5" />
            <circle cx="0" cy="-20" r="2.2" fill="#c62828" />
            <path d={CAP} fill="url(#pk-cap-round)" />
          </g>
          <path d={`M${CAP_CRACK.map(([x, y]) => `${x} ${y}`).join(" L")}`} fill="none" stroke="#fbf5e8" strokeWidth="1.8" strokeLinejoin="round" />
          <text x="0" y="1.4" textAnchor="middle" className="pk-day">
            JOUR {day}
          </text>
        </g>
      </svg>
    </div>
  );
}
