import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./kingyo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Matsuri » (id rpg), version du 2026-12-13.
// Remplace la soiree de fete (fete.tsx). La meilleure version notee (2/4,
// guirlande de lanternes) aurait double la semaine d'avant (Lanternes
// celestes) : on garde la fete d'ete, on change de stand.
// La phrase : le stand de peche aux poissons rouges (kingyo-sukui) ; le perso
// est au fond du bassin, on le voit a travers l'eau, et les poissons nagent
// au-dessus de lui.
// Construction B : une lumiere (l'eau : teinte fraiche et reflets qui
// ondulent sur l'image) et un motif fin d'une seule famille qui part des
// bords : les poissons rouges, avec leur ombre portee sur l'image et les
// ronds qu'ils font a la surface. Le visage reste libre.
// Le nom est sur l'enseigne de tissu du stand, tendue en haut du bassin.
// L'epuisette de papier (poi) attend en bas a droite.
// Animation : les reflets ondulent, les poissons battent de la queue et
// louvoient, deux autres traversent ; des ronds s'ouvrent ; l'enseigne
// ondule au vent. A la souris, l'epuisette suit la main.
// Squelette : enseigne en haut, poissons sur les cotes et en bas.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Reflets de l'eau : filet de lignes claires qui se raccorde sur ses bords */
function caustic(seed: number) {
  const r = rng(seed);
  const [n, c] = [4, 20];
  const T = n * c;
  const P = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => [i * c + (r() - 0.5) * 12, j * c + (r() - 0.5) * 12]));
  const at = (i: number, j: number) => {
    const [x, y] = P[i % n][j % n];
    return [x + Math.floor(i / n) * T, y + Math.floor(j / n) * T];
  };
  let d = "";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (const [di, dj] of [
        [1, 0],
        [0, 1],
      ]) {
        const [ax, ay] = at(i, j);
        const [bx, by] = at(i + di, j + dj);
        const k = (r() - 0.5) * 9;
        const [cx, cy] = [(ax + bx) / 2 - (by - ay) * k * 0.08, (ay + by) / 2 + (bx - ax) * k * 0.08];
        for (const [ox, oy] of [
          [0, 0],
          [-T, 0],
          [0, -T],
          [-T, -T],
        ])
          d += `M${f2(ax + ox)} ${f2(ay + oy)} Q${f2(cx + ox)} ${f2(cy + oy)} ${f2(bx + ox)} ${f2(by + oy)} `;
      }
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${T}' height='${T}' viewBox='0 0 ${T} ${T}'><filter id='b'><feGaussianBlur stdDeviation='1.1'/></filter><path d='${d}' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round' filter='url(#b)'/></svg>`,
  );
}
const CAUSTIC = `${caustic(5)}, ${caustic(17)}`;

/** Poisson rouge vu de dessus, nez vers +x, centre en (0,0) */
const BODY = "M16 0 C16 -4.4 10 -6.4 3 -6.2 C-4 -5.8 -9 -3.2 -11 0 C-9 3.2 -4 5.8 3 6.2 C10 6.4 16 4.4 16 0 Z";
const TAIL = "M-9 0 C-14 -3 -18 -10 -26 -14 C-32 -16 -39 -13 -37 -8 C-34 -5 -31 -3 -29 0 C-31 3 -34 5 -37 8 C-39 13 -32 16 -26 14 C-18 10 -14 3 -9 0 Z";
const RAYS = [-13, -9, -5, -1.5, 1.5, 5, 9, 13].map((y) => `M-10 0 Q-20 ${f2(y * 0.45)} -33 ${f2(y)}`).join(" ");
/** Ecailles : petits arcs sur le dos */
const SCALES = (() => {
  let d = "";
  for (let x = 9; x > -7; x -= 2.6)
    for (const y of [-3, 0, 3]) d += `M${f2(x)} ${f2(y - 1.3)} q-1.3 1.3 0 2.6 `;
  return d;
})();
type Kind = "red" | "white" | "black";

function Fish({ kind }: { kind: Kind }) {
  return (
    <>
      <path d={`${BODY} ${TAIL}`} className="gyo-shadow" transform="translate(6 10)" />
      <g className="gyo-tail">
        <path d={TAIL} fill={`url(#gyo-fin-${kind})`} />
        <path d={RAYS} className="gyo-rays" />
      </g>
      <ellipse cx="5" cy="-7.6" rx="3.8" ry="1.6" transform="rotate(-28 5 -7.6)" fill={`url(#gyo-fin-${kind})`} />
      <ellipse cx="5" cy="7.6" rx="3.8" ry="1.6" transform="rotate(28 5 7.6)" fill={`url(#gyo-fin-${kind})`} />
      <path d={BODY} fill={`url(#gyo-${kind})`} />
      {kind === "white" && (
        <>
          <path d="M14 -2 C12 -6 6 -6 5 -2 C4 2 9 4 12 3 C15 2 15 0 14 -2 Z" fill="#e8401c" />
          <path d="M-1 -5 C-5 -4 -7 0 -4 3 C-1 5 2 2 1 -1 Z" fill="#e8401c" />
        </>
      )}
      <path d={SCALES} className="gyo-scales" />
      <path d="M13 0 L-8 0" className="gyo-back" />
      <circle cx="12.8" cy="-3.9" r="1.05" className="gyo-eye" />
      <circle cx="12.8" cy="3.9" r="1.05" className="gyo-eye" />
    </>
  );
}

/** Poissons qui louvoient : x, y, cap en degres, taille, robe */
const SCHOOL: [number, number, number, number, Kind][] = [
  [10, 120, 78, 1.35, "red"],
  [18, 236, -58, 1.15, "white"],
  [78, 300, 6, 1.45, "red"],
  [212, 138, 106, 1.3, "white"],
  [196, 252, -120, 1.5, "black"],
];
/** L'epuisette : papier dechire, manche plat perce */
const TEAR = "M56 64 L53 57 L58 52 L55 46 L62 43 L66 49 L71 47 L71.5 52 L66 60 Z";
const PAPER = `M7 40 A33 33 0 1 0 73 40 A33 33 0 1 0 7 40 Z ${TEAR}`;
const HANDLE = "M34 70 L35 126 Q40 130 45 126 L46 70 Z M37.6 119 A2.4 2.4 0 1 0 42.4 119 A2.4 2.4 0 1 0 37.6 119 Z";
/** Ronds dans l'eau */
const RINGS: [number, number][] = [
  [38, 96],
  [186, 112],
  [24, 248],
  [170, 274],
  [92, 300],
];

export function KingyoDefs(): ReactElement {
  return (
    <>
      <radialGradient id="gyo-red" cx="0.6" cy="0.4" r="0.7">
        <Stops s={[[0, "#ffc27a"], [0.35, "#ff6a24"], [0.75, "#d8260e"], [1, "#9a1406"]]} />
      </radialGradient>
      <radialGradient id="gyo-white" cx="0.6" cy="0.4" r="0.7">
        <Stops s={[[0, "#ffffff"], [0.6, "#f6ece2"], [1, "#d8c4b4"]]} />
      </radialGradient>
      <radialGradient id="gyo-black" cx="0.6" cy="0.4" r="0.7">
        <Stops s={[[0, "#5a5266"], [0.5, "#26222c"], [1, "#0c0a10"]]} />
      </radialGradient>
      <linearGradient id="gyo-fin-red" x1="1" y1="0" x2="0" y2="0">
        <Stops s={[[0, "rgba(255,110,50,0.9)"], [1, "rgba(255,150,90,0.25)"]]} />
      </linearGradient>
      <linearGradient id="gyo-fin-white" x1="1" y1="0" x2="0" y2="0">
        <Stops s={[[0, "rgba(255,250,244,0.85)"], [1, "rgba(255,250,244,0.2)"]]} />
      </linearGradient>
      <linearGradient id="gyo-fin-black" x1="1" y1="0" x2="0" y2="0">
        <Stops s={[[0, "rgba(30,26,36,0.9)"], [1, "rgba(30,26,36,0.25)"]]} />
      </linearGradient>
      {/* Tissu de l'enseigne : plis verticaux */}
      <linearGradient id="gyo-cloth" x1="0" y1="0" x2="1" y2="0">
        <Stops
          s={[
            [0, "#9e160e"],
            [0.1, "#d0281a"],
            [0.22, "#ae1c12"],
            [0.36, "#d82c1c"],
            [0.5, "#b41e14"],
            [0.64, "#d42a1a"],
            [0.78, "#aa1a12"],
            [0.9, "#d0281a"],
            [1, "#9a140c"],
          ]}
        />
      </linearGradient>
      <linearGradient id="gyo-pole" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#8a5a2e"], [0.4, "#5a361a"], [1, "#2e1a0c"]]} />
      </linearGradient>
    </>
  );
}

/** Vagues du bas de l'enseigne (seigaiha) */
const WAVES = (() => {
  let d = "";
  for (let x = 4; x < 220; x += 12)
    for (const k of [6, 3.6]) d += `M${f2(x - k)} 56 A${k} ${k} 0 0 1 ${f2(x + k)} 56 `;
  return d;
})();

export function Kingyo({ card, day }: P) {
  return (
    <div className="sk sk-gyo">
      <Win x={0} y={0} w={220} h={307} className="gyo-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* L'eau : teinte fraiche, fond plus profond sur les bords, reflets */}
      <i className="gyo-water" />
      <i className="gyo-caustic" style={{ backgroundImage: CAUSTIC }} />

      {/* Les poissons et leurs ronds */}
      <Layer className="gyo-pond">
        {RINGS.map(([x, y], i) => (
          <g key={i} className="gyo-ring" style={{ animationDelay: `${-i * 1.7}s` }}>
            <circle cx={x} cy={y} r="9" />
            <circle cx={x} cy={y} r="5.5" />
          </g>
        ))}
        {SCHOOL.map(([x, y, a, s, kind], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <g className="gyo-drift" style={{ animationDelay: `${-i * 1.9}s`, "--t": `${8 + (i % 3) * 1.6}s` } as CSSProperties}>
              <Fish kind={kind} />
            </g>
          </g>
        ))}
        <g className="gyo-cross gyo-cross-a">
          <g transform="translate(0 268) rotate(-8) scale(1.05)">
            <Fish kind="red" />
          </g>
        </g>
        <g className="gyo-cross gyo-cross-b">
          <g transform="translate(0 214) rotate(188) scale(0.85)">
            <Fish kind="white" />
          </g>
        </g>
      </Layer>

      {/* L'epuisette de papier */}
      <div className="gyo-poi">
        <svg viewBox="0 0 80 130" aria-hidden>
          <path d={HANDLE} fillRule="evenodd" className="gyo-handle" />
          <path d="M37.5 76 L37 110" className="gyo-shine" />
          <path d={PAPER} fillRule="evenodd" className="gyo-paper" />
          <path d={TEAR} className="gyo-tear" />
          <path d="M14 30 Q30 22 46 30 T70 34 M12 50 Q28 44 44 52 T60 54 M20 62 Q32 58 46 63" className="gyo-fiber" />
          <g transform="translate(36 38) rotate(-24) scale(0.62)">
            <Fish kind="red" />
          </g>
          <circle cx="40" cy="40" r="33" className="gyo-rim" />
          <path d="M14 22 A33 33 0 0 1 52 9" className="gyo-shine" />
        </svg>
      </div>

      {/* L'enseigne du stand */}
      <div className="gyo-sign">
        <svg viewBox="0 0 220 68" preserveAspectRatio="none" aria-hidden>
          <path d="M8 8 H212 V58 Q186 64 160 59 T108 60 T56 59 T8 60 Z" fill="url(#gyo-cloth)" />
          <path d={WAVES} className="gyo-waves" />
          <path d="M8 8 H212 V58 Q186 64 160 59 T108 60 T56 59 T8 60 Z" className="gyo-hem" />
          <rect x="-2" y="3" width="224" height="6" rx="3" fill="url(#gyo-pole)" />
          <path d="M-2 4.6 H222" stroke="rgba(255,220,170,0.45)" strokeWidth="0.7" />
          {[30, 80, 140, 190].map((x) => (
            <path key={x} d={`M${x} 3 V10`} stroke="#2a1a0c" strokeWidth="1.2" />
          ))}
        </svg>
        <div className="gyo-text">
          <div className="gyo-kicker">金魚すくい</div>
          <div className="gyo-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
            {card.name}
          </div>
          <div className="gyo-sub fr-line">
            {card.anime || "—"} · soir {day} · {rankTxt(card.rank)}
          </div>
        </div>
      </div>
    </div>
  );
}
