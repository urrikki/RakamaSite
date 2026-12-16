import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./artifice-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « 14 Juillet » (id 14-juillet), version du 2026-12-13. Remplace la
// Bastille (1/1), la Patrouille de France (1/4) et la Medaille.
// La phrase : le soir du 14 juillet, le perso est eclaire par le feu
// d'artifice ; quelqu'un a ecrit son nom dans la nuit au cierge magique.
// Construction B : une lumiere (les gerbes qui eclatent en haut, et l'eclair
// colore qu'elles jettent sur lui, bleu, blanc puis rouge) et un motif fin
// d'une seule famille qui part du bord du haut : les gerbes elles-memes, en
// rayons de points et en traines qui retombent.
// Le nom est un trait de lumiere a main levee, comme une photo en pose
// longue ; le cierge crepite encore au bout de la derniere lettre. En
// dessous : l'anime, la date et le rang.
// Animation : trois gerbes eclatent tour a tour, chacune teinte l'image de
// sa couleur ; le cierge crepite. A la souris, c'est le bouquet final.
// Squelette : gerbes en haut, nom en bas, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Gerbes : centre, rayon, couleur, retard */
const BURSTS: [number, number, number, "b" | "w" | "r", number][] = [
  [42, 40, 40, "b", 0],
  [176, 30, 46, "w", 1.6],
  [118, 8, 34, "r", 3.2],
  [206, 98, 17, "b", 2.4],
  [12, 112, 15, "r", 0.8],
];
/** Une gerbe : rayons de points qui retombent un peu (gravite) */
const burst = (r: number, seed: number) => {
  const g = rng(seed);
  let dots = "";
  let rays = "";
  const n = r > 25 ? 30 : 18;
  const sc = Math.min(1, r / 34);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + g() * 0.08;
    const len = r * (0.82 + g() * 0.2);
    let px = 0;
    let py = 0;
    for (let k = 1; k <= 6; k++) {
      const t = k / 6;
      const x = Math.cos(a) * len * t;
      const y = Math.sin(a) * len * t + t * t * r * 0.16;
      const s = (0.35 + t * 0.75) * sc;
      dots += `M${f2(x - s)} ${f2(y)} a${f2(s)} ${f2(s)} 0 1 0 ${f2(s * 2)} 0 a${f2(s)} ${f2(s)} 0 1 0 ${f2(-s * 2)} 0 `;
      if (k > 1) rays += `M${f2(px)} ${f2(py)} L${f2(x)} ${f2(y)} `;
      px = x;
      py = y;
    }
    // Traine qui retombe, en pointilles, au bout d'un rayon sur deux
    if (r > 25 && i % 2 === 0) {
      rays += `M${f2(px)} ${f2(py)} q${f2(Math.cos(a) * r * 0.18)} ${f2(r * 0.05)} ${f2(Math.cos(a) * r * 0.22)} ${f2(r * 0.42)} `;
    }
  }
  // Le coeur (pistil) : un petit anneau de points blancs
  let core = "";
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    for (const t of [0.22, 0.34]) {
      const [x, y, s] = [Math.cos(a) * r * t, Math.sin(a) * r * t, 0.45 * sc];
      core += `M${f2(x - s)} ${f2(y)} a${f2(s)} ${f2(s)} 0 1 0 ${f2(s * 2)} 0 a${f2(s)} ${f2(s)} 0 1 0 ${f2(-s * 2)} 0 `;
    }
  }
  return { dots, rays, core };
};
const SHAPES = BURSTS.map(([, , r], i) => burst(r, 40 + i * 7));
/** Etincelles du cierge : petits traits rayonnants */
const SPARKS = (() => {
  const g = rng(5);
  let d = "";
  for (let i = 0; i < 22; i++) {
    const a = g() * Math.PI * 2;
    const [r0, r1] = [1.5 + g() * 2, 5 + g() * 9];
    d += `M${f2(Math.cos(a) * r0)} ${f2(Math.sin(a) * r0)} L${f2(Math.cos(a) * r1)} ${f2(Math.sin(a) * r1)} `;
    if (g() < 0.5) {
      const b = a + (g() - 0.5) * 1.2;
      d += `M${f2(Math.cos(a) * r1)} ${f2(Math.sin(a) * r1)} l${f2(Math.cos(b) * 3)} ${f2(Math.sin(b) * 3)} `;
    }
  }
  return d;
})();

export function ArtificeDefs(): ReactElement {
  return <></>;
}

export function Artifice({ card, day }: P) {
  const long = card.name.length > 12;
  return (
    <div className="sk sk-fa">
      <Win x={0} y={0} w={220} h={307} className="fa-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="fa-night" />
      {/* L'eclair colore de chaque gerbe sur l'image */}
      {BURSTS.map(([x, y, , c, d], i) => (
        <i key={i} className={`fa-flash fa-${c}`} style={{ "--x": `${f2(x / 2.2)}%`, "--y": `${f2(y / 3.07)}%`, animationDelay: `${d}s` } as CSSProperties} />
      ))}

      {/* Les gerbes */}
      <Layer className="fa-sky">
        {BURSTS.map(([x, y, , c, d], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className={`fa-burst fa-${c}`} style={{ animationDelay: `${d}s` }}>
              <path d={SHAPES[i].rays} className="fa-rays" />
              <path d={SHAPES[i].dots} className="fa-dots" />
              <path d={SHAPES[i].core} className="fa-core" />
            </g>
          </g>
        ))}
      </Layer>

      {/* Le nom, ecrit au cierge magique */}
      <Layer className="fa-name">
        <text x="195" y="266" textAnchor="end" className="fa-glow" textLength={long ? 188 : undefined} lengthAdjust="spacingAndGlyphs">
          {card.name}
        </text>
        <text x="195" y="266" textAnchor="end" className="fa-line" textLength={long ? 188 : undefined} lengthAdjust="spacingAndGlyphs">
          {card.name}
        </text>
      </Layer>
      <div className="fa-sub fr-line">
        {card.anime || "—"} · 14 juillet, jour {day} · {rankTxt(card.rank)}
      </div>
      {/* Le cierge, qui crepite encore */}
      <Layer className="fa-sparkler">
        <path d="M206 259 L226 316" className="fa-stick" />
        <g transform="translate(206 259)">
          <circle r="2.6" className="fa-head" />
          <path d={SPARKS} className="fa-sparks" />
          <path d={SPARKS} className="fa-sparks fa-sparks2" transform="rotate(37)" />
        </g>
      </Layer>
    </div>
  );
}
