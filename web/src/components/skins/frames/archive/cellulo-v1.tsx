import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./cellulo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cellulo » (id broderie), version du 2026-12-13.
// Remplace le Point de croix (canevas.tsx) : 1 chez Urrikki deux fois de
// suite (1/4 puis 1/3), le theme ne lui parle pas. Ici un objet de fan
// d'anime.
// La phrase : le perso est peint sur un cellulo d'animation, pose sur la
// barre a tenons de la table de l'animateur.
// Construction A : un vrai cellulo et ses codes. Le decor peint s'arrete
// avant les bords du haut et du bas, ou l'on voit le papier dessous ; la
// feuille d'acetate est percee des trois trous de calage, enfiles sur les
// tenons de la barre ; au crayon gras, le numero de plan (le rang) en rouge
// et l'episode (le jour) en bleu ; le nom ecrit au marqueur noir dans la
// marge ; poussieres et rayures sur l'acetate, reflet de la feuille.
// Animation : a l'apparition la feuille descend et s'enfile sur les tenons.
// Ensuite un reflet glisse sur l'acetate. A la souris, le reflet suit la
// main.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const svgDoc = (body: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='880' height='1228'>${body}</svg>`;

/** Bord du decor peint : la gouache s'arrete en un bord un peu irregulier */
const PAINT = dataSvg(
  svgDoc(
    `<filter id='d' x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type='fractalNoise' baseFrequency='0.06 0.5' numOctaves='2' seed='8'/><feDisplacementMap in='SourceGraphic' scale='3.2' xChannelSelector='R' yChannelSelector='G'/></filter><rect x='-10' y='31' width='240' height='230' fill='#000' filter='url(#d)'/>`,
  ),
);
/** Poussieres et rayures sur l'acetate */
const DUST = (() => {
  const r = rng(61);
  let s = "";
  for (let i = 0; i < 260; i++) s += `<circle cx='${f2(r() * 220)}' cy='${f2(r() * 307)}' r='${f2(0.35 + r() * 0.7)}' opacity='${f2(0.4 + r() * 0.6)}'/>`;
  for (let i = 0; i < 16; i++) {
    const [x, y, a, l] = [r() * 220, r() * 307, -0.6 + r() * 1.2, 14 + r() * 40];
    s += `<path d='M${f2(x)} ${f2(y)} l${f2(Math.cos(a) * l)} ${f2(Math.sin(a) * l)}' stroke='#fff' stroke-width='0.3' opacity='0.55'/>`;
  }
  // Peluches : fibres bouclees prises sous l'acetate
  for (let i = 0; i < 12; i++) {
    const [x, y] = [r() * 220, r() * 307];
    let d = `M${f2(x)} ${f2(y)}`;
    for (let k = 0; k < 3; k++) d += ` q${f2((r() - 0.5) * 9)} ${f2((r() - 0.5) * 9)} ${f2((r() - 0.5) * 8)} ${f2((r() - 0.5) * 8)}`;
    s += `<path d='${d}' fill='none' stroke='#fff' stroke-width='0.35' opacity='0.8'/>`;
  }
  return dataSvg(svgDoc(`<g fill='#fff'>${s}</g>`));
})();

/** Tenons de la barre : rond au centre, plats de chaque cote */
/** Reperes de cadrage au crayon bleu, aux coins du decor peint */
const FRAME = "M5 40 V27 H18 M202 27 H215 V40 M5 252 V265 H18 M202 265 H215 V252";

/** Morceaux de ruban adhesif qui tiennent la feuille aux coins du bas */
const tape = (cx: number, cy: number, a: number) => {
  const r = rng(Math.round(cx * 7 + cy));
  const [w, h] = [34, 11];
  const zig = (x: number, s: number) =>
    Array.from({ length: 6 }, (_, i) => `L${f2(x + (i % 2 ? s : 0) * (0.6 + r() * 0.8))} ${f2(-h / 2 + (i * h) / 5)}`).join(" ");
  const d = `M${-w / 2} ${-h / 2} L${w / 2} ${-h / 2} ${zig(w / 2, 1.2)} L${-w / 2} ${h / 2} ${zig(-w / 2, -1.2).split(" L").reverse().join(" L")} Z`;
  return { d, t: `translate(${cx} ${cy}) rotate(${a})` };
};
const TAPES = [tape(14, 262, 38), tape(206, 262, -38)];

const PEGS: [number, number, number, number][] = [
  [64, 9.2, 20, 6.2],
  [136, 9.2, 20, 6.2],
];

export function CelluloDefs(): ReactElement {
  return (
    <>
      <linearGradient id="cel-bar" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#9aa1aa"], [0.35, "#e6e9ed"], [0.6, "#a3a9b1"], [1, "#5e646c"]]} />
      </linearGradient>
      <linearGradient id="cel-peg" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [0.4, "#d4d8dd"], [0.75, "#8e949c"], [1, "#6a7078"]]} />
      </linearGradient>
    </>
  );
}

export function Cellulo({ card, day }: P) {
  const cut = `C-${rankTxt(card.rank).replace("#", "")}`;
  return (
    <div className="sk sk-cel" style={{ "--cel-paint": PAINT, "--cel-dust": DUST } as CSSProperties}>
      {/* La table : papier et barre a tenons */}
      <svg className="cel-board" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <rect x="58" y="8" width="104" height="8.4" rx="1.6" fill="url(#cel-bar)" stroke="#4d535b" strokeWidth="0.4" />
        {PEGS.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={h / 2} fill="url(#cel-peg)" stroke="#4d535b" strokeWidth="0.4" />
        ))}
        <circle cx="110" cy="12.2" r="4.3" fill="url(#cel-peg)" stroke="#4d535b" strokeWidth="0.4" />
        {/* Lignes imprimees du papier : champs du plan, de l'episode et du nom */}
        <path d="M5 25.5 H54 M166 25.5 H215 M24 290.5 H196" fill="none" stroke="#9aa7b8" strokeWidth="0.5" />
      </svg>
      <div className="cel-print" aria-hidden>
        Rakama Animation · 2027
      </div>

      {/* La feuille d'acetate */}
      <div className="cel-sheet">
        <Win x={0} y={0} w={220} h={307} className="cel-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="cel-dust" />
        <i className="cel-glare" />
        <svg className="cel-holes" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          {PEGS.map(([x, y, w, h], i) => (
            <rect key={i} x={x - 1.2} y={y - 1} width={w + 2.4} height={h + 2} rx={(h + 2) / 2} />
          ))}
          <circle cx="110" cy="12.2" r="5.3" />
          <path className="cel-frame" d={FRAME} />
          {/* Sceau du studio tamponne sur l'acetate */}
          <g className="cel-seal" transform="translate(194 240) rotate(-12)">
            <circle r="11" />
            <circle r="8.6" />
            <text y="3.6" textAnchor="middle">
              動画
            </text>
          </g>
          {TAPES.map((p, i) => (
            <g key={i} transform={p.t} className="cel-tape">
              <path d={p.d} />
              <path d="M-15 -3.2 H15 M-15 2.6 H15" />
            </g>
          ))}
        </svg>
        <i className="cel-edge" />
        <div className="cel-cut" style={{ fontSize: fit(cut, 1.6, 5, 1.1) }}>
          {cut}
          <span className="cel-layer">A</span>
        </div>
        <div className="cel-ep">ép. {day}</div>
        <div className="cel-foot">
          <div className="cel-name fr-line" style={{ fontSize: fit(card.name, 1.85, 11, 1.05) }}>
            {card.name}
          </div>
          <div className="cel-anime fr-line">{card.anime || "—"}</div>
        </div>
      </div>
    </div>
  );
}
