import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, dir, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./jungle-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Temple perdu » (id passeport), creee le 2026-12-12 a la place du
// Daguerreotype (2/1 : un procede photo, sans decor).
// Theme : la porte d'un temple mange par la jungle. Emotion : la decouverte.
//   - cotes : les deux piliers de pierre, blocs sculptes et mousse, chacun avec
//     sa torche ;
//   - haut : le linteau et sa frise, les lianes, les feuilles geantes ; le soleil
//     d'or porte le rang ;
//   - bas : le tresor sur les marches, des fougeres ; le nom est
//     grave dans la pierre du seuil.
// Animation : les flammes dansent, les feuilles se balancent, l'or brille, des
// lucioles passent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0e1a14";

/** Bloc de pierre aux bords irreguliers */
function block(x: number, y: number, w: number, h: number, r: () => number): Pt[] {
  const j = () => (r() - 0.5) * 2;
  return [[x + 1.6, y + j() * 0.5, 1], [x + w * 0.5, y + j(), 1], [x + w - 1.6, y + j() * 0.5, 1], [x + w, y + 1.6, 1], [x + w + j() * 0.6, y + h * 0.5, 1], [x + w, y + h - 1.6, 1], [x + w - 1.8, y + h, 1], [x + w * 0.45, y + h + j() * 0.6, 1], [x + 1.6, y + h, 1], [x, y + h - 2, 1], [x + j() * 0.6, y + h * 0.4, 1], [x, y + 1.8, 1]];
}
/** Glyphes graves, dans une case de 20 x 20 centree */
const GLYPHS = [
  "M-7 -7 H7 V7 H-3 V-3 H3 V3",
  "M-7 -2 a7 7 0 0 1 14 0 M-4 -1 v2 M4 -1 v2 M-7 5 H7 M-4 5 v3 M0 5 v3 M4 5 v3",
  "M0 -8 L8 0 L0 8 L-8 0 Z M0 -3.6 L3.6 0 L0 3.6 L-3.6 0 Z",
  "M-8 4 L-4 -4 L0 4 L4 -4 L8 4 M-8 8 H8",
  "M-6 -6 a6 6 0 1 1 0 12 M-6 -2 a2 2 0 1 1 0 4 M4 -7 h4 M4 7 h4",
];
const SIDE_STONES = (() => {
  const r = rng(6);
  return [0, 1].map((k) => {
    let y = 44;
    const out: { d: string; g: string; x: number; y: number; moss: string; cut: string }[] = [];
    while (y < 262) {
      const h = 27 + r() * 6;
      const w = 25 + r() * 6 - (y > 110 && y < 180 ? 3 : 0);
      const pts = block(-5, y, w + 5, h, r);
      let moss = "";
      const n = 3 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) moss += disc(r() * w, y + 1.4 + r() * 1.6, 2 + r() * 2.4);
      const cx = w * 0.6;
      out.push({ d: trace(pts), g: GLYPHS[Math.floor(r() * 5)], x: w / 2 - 0.6, y: y + h / 2 + 1, moss, cut: `M${f2(cx)} ${f2(y + h)} l${f2(-3 - r() * 3)} ${f2(-5 - r() * 4)} l2.4 -4` });
      y += h + 0.6;
    }
    return { k, out };
  });
})();
const LINTEL = (() => {
  const r = rng(23);
  return [[-6, 42], [37, 34], [72, 76], [149, 34], [184, 44]].map(([x, w]) => trace(block(x, -8, w, 30 + r() * 5, r)));
})();

/** Feuille decoupee (monstera) : pointe en (0, -L) */
function leaf(L: number) {
  const W = L * 0.42;
  const side = (s: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const w = W * Math.sin(Math.PI * (0.16 + u * 0.8)) * s;
      out.push([w, -L * (0.04 + u * 0.82)]);
      if (i < 5) out.push([w * 0.42, -L * (0.13 + u * 0.82), 1]);
    }
    return out;
  };
  let veins = `M0 0 L0 ${f2(-L * 0.95)} `;
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) veins += `M0 ${f2(-L * (0.02 + i * 0.16))} L${f2(s * W * 0.72 * Math.sin(Math.PI * (0.2 + i * 0.15)))} ${f2(-L * (0.1 + i * 0.165))} `;
  return { d: trace([[0, 2, 1], ...side(1), [0, -L, 1], ...side(-1).reverse()]), veins };
}
const LEAF = leaf(50);
/** Feuilles : x, y, angle, taille, ton */
const LEAVES: [number, number, number, number, number][] = [
  [-4, 4, 118, 0.9, 1], [30, -10, 168, 0.95, 0], [4, -6, 142, 1.12, 2],
  [224, 4, -118, 0.9, 1], [190, -10, -168, 0.95, 0], [216, -6, -142, 1.12, 2],
  [-8, 262, 58, 0.9, 0], [-4, 284, 78, 0.95, 2], [228, 262, -58, 0.9, 0], [224, 284, -78, 0.95, 2],
];
const TONES: [string, string][] = [["#1b7a4c", "#8fe07a"], ["#2a9a4e", "#c4f08a"], ["#49b84e", "#e2ffa0"]];

/** Lianes : courbe et petites feuilles */
const VINES = ([[[34, 24], [30, 80], [40, 128]], [[188, 24], [194, 70], [183, 112]], [[68, 26], [84, 46], [104, 24]], [[118, 24], [138, 48], [156, 26]]] as Pt[][]).map((c) => {
  const line = bez(c, 26);
  let leafs = "";
  for (let i = 2; i < 26; i += 2) {
    const { t, n } = dir(line, i);
    const s = i % 4 ? 1 : -1;
    const [x, y] = line[i];
    leafs += taper(bez([[x, y], [x + n[0] * s * 4 + t[0] * 2, y + n[1] * s * 4 + t[1] * 2], [x + n[0] * s * 7 + t[0] * 4, y + n[1] * s * 7 + t[1] * 4 + 2]], 8), (u) => Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.15)) * 4.4);
  }
  return { stem: taper(line, () => 1.8), leafs, o: `${c[0][0]}px ${c[0][1]}px` };
});

/** Tas d'or : pieces empilees */
const COINS = (() => {
  const r = rng(52);
  return Array.from({ length: 46 }, (_, i) => {
    const u = i / 46;
    const x = 110 + (r() - 0.5) * (124 - u * 76);
    return { x, y: 264 - u * 17 * (1 - Math.abs(x - 110) / 70) - r() * 2, a: (r() - 0.5) * 40 };
  });
})();

export function JungleDefs(): ReactElement {
  return (
    <>
      <linearGradient id="gz-stone" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#c3cdb4"], [0.35, "#8b9a88"], [0.75, "#5c6c64"], [1, "#36443f"]]} />
      </linearGradient>
      <linearGradient id="gz-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff8c8"], [0.3, "#ffd24a"], [0.6, "#c4801c"], [0.8, "#ffe48a"], [1, "#8a5210"]]} />
      </linearGradient>
      <linearGradient id="gz-fire" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#fff6b0"], [0.35, "#ffc62a"], [0.7, "#ff6a1a"], [1, "#e0281a"]]} />
      </linearGradient>
      <symbol id="gz-leaf" viewBox="-30 -56 60 60" overflow="visible">
        <path d={LEAF.d} stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
      </symbol>
      <symbol id="gz-temple" viewBox="0 0 220 307">
        {SIDE_STONES.map(({ k, out }) => (
          <g key={k} transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            {out.map((b, i) => (
              <g key={i}>
                <path d={b.d} fill="url(#gz-stone)" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
                <g transform={`translate(${f2(b.x)} ${f2(b.y)}) scale(0.95)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d={b.g} stroke="#e4ecd0" strokeWidth="1.5" transform="translate(0.8 0.9)" />
                  <path d={b.g} stroke="#26342e" strokeWidth="1.9" />
                </g>
                <path d={b.cut} fill="none" stroke="#26342e" strokeWidth="1" />
                <path d={b.moss} fill="#1e4a24" stroke="#1e4a24" strokeWidth="1.8" />
                <path d={b.moss} fill="#6cbb3e" />
              </g>
            ))}
          </g>
        ))}
        {LINTEL.map((d, i) => (
          <path key={i} d={d} fill="url(#gz-stone)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        ))}
        <g transform="translate(110 9)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {["#e4ecd0", "#26342e"].map((c, i) => (
            <path key={c} d="M-32 8 V-6 H-22 V4 H-26 V-1 M32 8 V-6 H22 V4 H26 V-1 M-15 8 V2 a15 12 0 0 1 30 0 V8 M-8 1 h5 v4 h-5 Z M3 1 h5 v4 h-5 Z M-5 10.4 H5" stroke={c} strokeWidth={i ? 2 : 1.6} transform={i ? undefined : "translate(0.8 0.9)"} />
          ))}
        </g>
      </symbol>
      <symbol id="gz-step" viewBox="0 0 220 307">
        <path d="M-6 262 H226 V312 H-6 Z" fill="#26342e" />
        {COINS.map((c, i) => (
          <g key={i} transform={`translate(${f2(c.x)} ${f2(c.y)}) rotate(${f2(c.a)})`}>
            <ellipse rx="5" ry="2.8" cy="1.2" fill="#8a5210" stroke={INK} strokeWidth="0.9" />
            <ellipse rx="5" ry="2.8" fill="url(#gz-gold)" stroke={INK} strokeWidth="0.9" />
            <ellipse rx="2.8" ry="1.4" fill="none" stroke="#a8641a" strokeWidth="0.7" />
          </g>
        ))}
        {/* Gemmes */}
        {([[74, 256, "#ff4a6a"], [138, 257, "#3ae0c4"], [104, 250, "#5a9cff"]] as [number, number, string][]).map(([x, y, c]) => (
          <g key={x} transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
            <path d="M-6 -3 L-3 -7 H3 L6 -3 L0 5 Z" fill={c} />
            <path d="M-6 -3 H6 M-3 -7 L-1.6 -3 L0 5 L1.6 -3 L3 -7" fill="none" strokeWidth="0.7" />
            <path d="M-4.4 -3.6 L-2.6 -6 H-0.6 L-1.6 -3.6 Z" fill="#fff" stroke="none" opacity="0.8" />
          </g>
        ))}
        <path d={trace([[-8, 266, 1], [52, 264], [110, 266], [170, 264], [228, 266, 1], [228, 312, 1], [-8, 312, 1]])} fill="url(#gz-stone)" stroke={INK} strokeWidth="1.8" />
        <path d="M-6 269 Q110 265.6 226 269" fill="none" stroke="#e4ecd0" strokeWidth="1.4" opacity="0.8" />
        <path d="M44 266 l5 9 l-3 6 M178 266 l-4 8 l5 8 l-2 5 M96 307 l3 -6 l-4 -4" fill="none" stroke="#26342e" strokeWidth="1.1" />
      </symbol>
      <symbol id="gz-sun" viewBox="-32 -32 64 64" overflow="visible">
        <path d={Array.from({ length: 16 }, (_, i) => { const t = (d: number, k: number): Pt => [Math.cos(rad(i * 22.5 + k)) * d, Math.sin(rad(i * 22.5 + k)) * d, 1]; return trace(i % 2 ? [t(20, -9), t(27, -6), t(27, 6), t(20, 9)] : [t(20, -9), t(32, 0), t(20, 9)]); }).join("")} fill="url(#gz-gold)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <circle r="22.6" fill="url(#gz-gold)" stroke={INK} strokeWidth="1.6" />
        <path d={Array.from({ length: 20 }, (_, i) => disc(Math.cos(rad(i * 18)) * 19.6, Math.sin(rad(i * 18)) * 19.6, 1.1)).join("")} fill="#8a5210" />
        <circle r="16.6" fill="#1a4a3a" stroke={INK} strokeWidth="1.3" />
        <path d="M-11.6 -10 A15.4 15.4 0 0 1 4 -14.8" fill="none" stroke="#7af0b0" strokeWidth="1.3" strokeLinecap="round" />
      </symbol>
      <symbol id="gz-torch" viewBox="-10 -12 20 40" overflow="visible">
        <path d="M-4.4 2 H4.4 L2.2 26 H-2.2 Z" fill="#7a4420" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-7 -3 H7 L5 5 H-5 Z" fill="url(#gz-gold)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-3.6 11 L3.2 9 M-3 17 L2.8 15 M-2.6 22 L2.4 20.6" stroke={INK} strokeWidth="1" />
      </symbol>
    </>
  );
}

const FLIES = (() => {
  const r = rng(90);
  return Array.from({ length: 14 }, (_, i) => ({ x: i % 2 ? r() * 22 : 78 + r() * 22, y: 30 + r() * 52, t: 3 + r() * 4, d: -r() * 6 }));
})();

export function Jungle({ card }: P) {
  return (
    <div className="sk sk-gz">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gz-shade" />
      <Layer>
        <use href="#gz-temple" />
      </Layer>
      {[0, 1].map((k) => (
        <div key={k} className={`gz-torch gz-torch${k}`}>
          <i />
          <svg viewBox="-10 -12 20 40" aria-hidden>
            <use href="#gz-torch" x="-10" y="-12" width="20" height="40" />
            <g transform="translate(0 -2)">
              <path className="gz-flame" d="M0 0 C-9 -3 -7 -12 -2 -17 C-2 -12 2 -12 1 -22 C8 -15 9 -4 0 0 Z" fill="url(#gz-fire)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" style={{ animationDelay: `${-k * 0.4}s` }} />
              <path className="gz-flame gz-core" d="M0 -1 C-4.4 -3 -3 -8 0 -11 C3.6 -8 4.4 -3 0 -1 Z" fill="#fff6b0" style={{ animationDelay: `${-k * 0.7 - 0.3}s` }} />
            </g>
          </svg>
        </div>
      ))}
      {VINES.map((v, i) => (
        <Layer key={i} className="gz-vine">
          <g style={{ transformOrigin: v.o, animationDelay: `${-i * 1.2}s` }}>
            <path d={v.stem} fill="#6aa83a" stroke={INK} strokeWidth="0.9" />
            <path d={v.leafs} fill="#49b84e" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
          </g>
        </Layer>
      ))}
      <Layer>
        <use href="#gz-step" />
      </Layer>
      {LEAVES.map(([x, y, a, s, t], i) => (
        <Layer key={i} className="gz-leaf">
          <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <g className="gz-sway" style={{ animationDelay: `${-i * 0.7}s` }}>
              <use href="#gz-leaf" x="-30" y="-56" width="60" height="60" fill={TONES[t][0]} />
              <path d={LEAF.veins} stroke={TONES[t][1]} strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>
          </g>
        </Layer>
      ))}
      <div className="gz-sun" title="Rang de favori AniList">
        <svg viewBox="-32 -32 64 64" aria-hidden>
          <use href="#gz-sun" x="-32" y="-32" width="64" height="64" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.2, 4.2, 0.8) }}>{rankTxt(card.rank)}</b>
      </div>
      {FLIES.map((b, i) => (
        <i key={i} className="gz-fly" style={{ left: `${f2(b.x)}%`, top: `${f2(b.y)}%`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s` } as CSSProperties} />
      ))}
      <div className="gz-name fr-line" style={{ fontSize: fit(card.name, 2.3, 11, 1.25) }}>
        {card.name}
      </div>
      <div className="gz-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
