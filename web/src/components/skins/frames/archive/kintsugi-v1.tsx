import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng } from "../kit";
import { f2, type Pt } from "../trace";
import "./kintsugi-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Kintsugi » (id kintsugi), version du 2026-12-13. Remplace la Fete
// des couleurs (3/3 au mieux) et la Joaillerie (4/2).
// La phrase : le perso est peint sur une porcelaine qui s'est brisee, puis
// qu'on a reparee a l'or.
// Construction B : une lumiere (un jour doux qui fait briller l'or et le
// vernis) et un motif fin d'une seule famille qui part des bords et passe sur
// l'image : les fissures dorees, qui se ramifient et s'arretent avant le
// visage. Un eclat manquant, comble d'or, dans le coin haut droit.
// Le nom est ecrit a l'or le long d'une derniere fissure, en bas ; le rang est
// grave dans l'eclat d'or ; l'anime et le jour, plus petits, a l'or aussi.
// Animation : a l'arrivee, l'or coule dans les fissures ; puis un reflet court
// le long des joints. A la souris, la lumiere suit la main sur le vernis.
// Squelette : aucun cadre, des lignes fines qui traversent ; le nom suit une
// courbe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une fissure : ligne brisee presque droite entre des points de passage,
 *  avec le petit tremble d'une vraie cassure */
function fracture(way: Pt[], seed: number): string {
  const r = rng(seed);
  let d = `M${f2(way[0][0])} ${f2(way[0][1])}`;
  for (let k = 1; k < way.length; k++) {
    const [a, b] = [way[k - 1], way[k]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(len / 6));
    const [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const j = i === n ? 0 : (r() - 0.5) * 3.2;
      d += ` L${f2(a[0] + (b[0] - a[0]) * u + nx * j)} ${f2(a[1] + (b[1] - a[1]) * u + ny * j)}`;
    }
  }
  return d;
}
/** Les cassures decoupent des eclats autour du visage, sans le toucher */
const CRACKS = [
  [[-2, 74], [26, 44], [52, 22], [86, -2]],
  [[26, 44], [10, 96], [-2, 118]],
  [[-2, 164], [22, 196], [44, 228], [60, 262]],
  [[22, 196], [-2, 236]],
  [[222, 112], [204, 150], [184, 196], [166, 232], [150, 262]],
  [[204, 150], [222, 176]],
  [[222, 58], [196, 70], [180, 40]],
  [[118, 307], [112, 286], [114, 266]],
  [[166, 232], [196, 246], [222, 240]],
].map((w, i) => fracture(w as Pt[], 41 + i * 13));

/** L'eclat manquant, comble d'or, dans le coin haut droit */
const CHIP = "M140 -2 L154 14 L150 28 L168 38 L186 35 L196 54 L214 56 L222 70 L222 -2 Z";
/** Un second eclat, au bord gauche */
const CHIP2 = "M-2 252 L14 258 L20 272 L36 280 L40 296 L56 309 L-2 309 Z";
/** Un petit manque au bord droit, entre deux cassures */
const CHIP3 = "M222 134 L210 142 L214 152 L206 162 L222 170 Z";
/** La fissure du nom, en bas */
const NAME_SEAM = "M-4 262 C40 252 70 270 112 262 C150 255 182 268 224 258";

export function KintsugiDefs(): ReactElement {
  return (
    <>
      <linearGradient id="nk-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="307">
        <Stops s={[[0, "#7a5420"], [0.16, "#f6e2a0"], [0.3, "#b08030"], [0.46, "#f9e9b4"], [0.6, "#a8782a"], [0.76, "#f2d98e"], [0.9, "#8a6424"], [1, "#e8c878"]]} />
      </linearGradient>
      <linearGradient id="nk-gold-v" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff1c4"], [0.45, "#e2b85c"], [0.55, "#b08030"], [1, "#f2d98e"]]} />
      </linearGradient>
      <path id="nk-name-path" d={NAME_SEAM} />
    </>
  );
}

export function Kintsugi({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const size = Math.min(17, 330 / (card.name.length * 1.15));
  return (
    <div className="sk sk-nk">
      <Win x={0} y={0} w={220} h={307} className="nk-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Vernis de la porcelaine, et la lumiere qui suit la main */}
      <i className="nk-glaze" />
      <i className="nk-light" />

      <Layer className="nk-seams">
        {/* Ombre de la fissure, puis l'or, puis son arete claire */}
        {CRACKS.map((d, i) => (
          <path key={`s${i}`} d={d} className="nk-shadow" />
        ))}
        {CRACKS.map((d, i) => (
          <path key={`g${i}`} d={d} pathLength={1} className="nk-gold" style={{ "--d": `${(0.15 + (i % 8) * 0.12).toFixed(2)}s` } as CSSProperties} />
        ))}
        {CRACKS.map((d, i) => (
          <path key={`h${i}`} d={d} pathLength={1} className="nk-glint" style={{ "--d": `${(2.2 + (i % 8) * 0.35).toFixed(2)}s` } as CSSProperties} />
        ))}
        {/* L'eclat comble d'or, le rang grave dedans */}
        <path d={CHIP} fill="#000" opacity="0.35" transform="translate(-1 1.6)" />
        <path d={CHIP} fill="url(#nk-gold)" stroke="#6b4a18" strokeWidth="0.8" strokeLinejoin="round" className="nk-chip" />
        <path d={CHIP2} fill="#000" opacity="0.35" transform="translate(1 1.6)" />
        <path d={CHIP2} fill="url(#nk-gold)" stroke="#6b4a18" strokeWidth="0.8" strokeLinejoin="round" className="nk-chip" />
        <path d={CHIP3} fill="#000" opacity="0.35" transform="translate(-1 1.6)" />
        <path d={CHIP3} fill="url(#nk-gold)" stroke="#6b4a18" strokeWidth="0.8" strokeLinejoin="round" className="nk-chip" />
        <path d="M168 6 C180 10 196 18 210 34" fill="none" stroke="#fff6d6" strokeWidth="0.6" opacity="0.7" />
        <text x="200" y="26" textAnchor="middle" className="nk-rank" fontSize={rank.length > 5 ? 8.4 : 10}>
          {rank}
        </text>
        {/* La fissure du nom */}
        <path d={NAME_SEAM} className="nk-shadow" />
        <path d={NAME_SEAM} pathLength={1} className="nk-gold" style={{ "--d": "1.1s" } as CSSProperties} />
        <text className="nk-name" fontSize={f2(size)} dy="-4">
          <textPath href="#nk-name-path" startOffset="50%" textAnchor="middle">
            {card.name}
          </textPath>
        </text>
      </Layer>
      <div className="nk-anime fr-line">
        {card.anime || "—"} · jour {day}
      </div>
    </div>
  );
}
