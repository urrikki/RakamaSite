import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./feu-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Feu de la Saint-Jean » (id synthwave), version du 2026-12-13.
// Remplace l'Orage (vitre embuee), la Tempete et le Synthwave : Urrikki,
// « le theme ne me parle pas ».
// La phrase : la nuit de la Saint-Jean, le perso est eclaire par le grand feu ;
// des braises montent et ecrivent son nom dans l'air.
// Construction B : une lumiere (le feu, orange, qui l'eclaire par en dessous
// et vacille ; la nuit au-dessus) et un motif fin d'une seule famille qui part
// du bord du bas : les flammes et leurs braises.
// Le nom est trace en lumiere de braise, comme au cierge, et brille. En
// dessous : l'anime, la nuit (le jour) et le rang, en petites lettres chaudes.
// Animation : le feu vacille, les braises montent en tournoyant, le nom
// s'ecrit puis rougeoie. A la souris, on souffle sur le feu : il gronde et
// lache une gerbe d'etincelles.
// Squelette : flammes en bas, nuit en haut, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Le haut du lit de braises, devant les flammes */
const BED = 264;
/** Une couche de feu : silhouette continue a pointes, plus haute sur les cotes
 *  (le visage reste libre). k = hauteur relative, p = phase, n = pointes */
const layer = (k: number, p: number, n: number) => {
  const pts: string[] = [];
  for (let x = -12; x <= 232; x += 3) {
    const e = Math.min(1, Math.abs(x - 110) / 112);
    const a = (12 + e ** 1.8 * 104) * k;
    const s = Math.max(0, Math.sin((x / 220) * n * Math.PI * 2 + p));
    const w = Math.sin(x * 0.21 + p * 3) * 0.12;
    pts.push(`${f2(x)} ${f2(BED + 4 - a * (0.32 + 0.68 * s ** 2.4 + w))}`);
  }
  return `M-12 ${BED + 20} L${pts.join(" L")} L232 ${BED + 20} Z`;
};
const FIRE = [
  { c: 0, a: layer(1, 0.2, 8.5), b: layer(0.94, 1.9, 9) },
  { c: 1, a: layer(0.7, 1.1, 10), b: layer(0.66, 2.8, 9.5) },
  { c: 2, a: layer(0.38, 0.6, 12), b: layer(0.36, 2.2, 11) },
];
/** Le bord du lit de braises : buches et charbons, en bosses */
const BED_EDGE = (() => {
  const r = rng(8);
  let d = `M-12 312 L-12 ${BED + 2}`;
  for (let x = -12; x < 232; ) {
    const w = 10 + r() * 16;
    d += ` Q${f2(x + w / 2)} ${f2(BED - 6 - r() * 6)} ${f2(x + w)} ${f2(BED + 2 + r() * 3)}`;
    x += w;
  }
  return `${d} L232 312 Z`;
})();

/** Points rougeoyants du lit de braises */
const COALS = (() => {
  const r = rng(71);
  let d = "";
  for (let i = 0; i < 90; i++) {
    const [x, y, s] = [r() * 220, BED + 2 + r() * 40, 0.5 + r() * 1.3];
    d += `M${f2(x - s)} ${f2(y)} a${f2(s)} ${f2(s * 0.7)} 0 1 0 ${f2(s * 2)} 0 a${f2(s)} ${f2(s * 0.7)} 0 1 0 ${f2(-s * 2)} 0 `;
  }
  return d;
})();

/** Les braises : depart en bas, derive de cote, duree, retard, taille */
const EMBERS = (() => {
  const r = rng(53);
  return Array.from({ length: 46 }, () => {
    const x = 4 + r() * 92;
    return { x, y: 62 + r() * 34, dx: (r() - 0.5) * 6, t: 3 + r() * 3.5, d: -r() * 6, s: 0.12 + r() * 0.2 };
  });
})();

export function FeuDefs(): ReactElement {
  return <></>;
}

export function Feu({ card, day }: P) {
  return (
    <div className="sk sk-fj">
      <Win x={0} y={0} w={220} h={307} className="fj-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* La nuit au-dessus, la lueur du feu en dessous */}
      <i className="fj-night" />
      <i className="fj-glow" />

      {/* Les braises qui montent */}
      {EMBERS.map((e, i) => (
        <i
          key={i}
          className="fj-ember"
          style={
            {
              left: `${f2(e.x)}%`,
              top: `${f2(e.y)}%`,
              width: `${f2(e.s)}em`,
              height: `${f2(e.s)}em`,
              "--dx": `${f2(e.dx)}em`,
              "--t": `${f2(e.t)}s`,
              animationDelay: `${f2(e.d)}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Les flammes, puis le lit de braises devant */}
      <Layer className="fj-fire">
        {FIRE.map((f) => (
          <g key={f.c} className={`fj-t fj-t${f.c}`}>
            <path d={f.a} className="fj-a" />
            <path d={f.b} className="fj-b" />
          </g>
        ))}
      </Layer>
      <Layer className="fj-bed">
        <path d={BED_EDGE} className="fj-bed-base" />
        <path d={COALS} className="fj-coals" />
      </Layer>

      {/* Le nom, ecrit par les braises */}
      <div className="fj-title">
        <svg className="fj-name" viewBox="0 0 220 40" preserveAspectRatio="xMidYMid meet" aria-label={card.name} role="img">
          <text x="110" y="29" textAnchor="middle" className="fj-ink" textLength={card.name.length > 13 ? 200 : undefined} lengthAdjust="spacingAndGlyphs">
            {card.name}
          </text>
          <text x="110" y="29" textAnchor="middle" className="fj-trace" textLength={card.name.length > 13 ? 200 : undefined} lengthAdjust="spacingAndGlyphs">
            {card.name}
          </text>
        </svg>
        <div className="fj-sub fr-line">
          {card.anime || "—"} · nuit {day} · {rankTxt(card.rank)}
        </div>
      </div>
    </div>
  );
}
