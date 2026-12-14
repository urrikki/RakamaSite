import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import { bez, dir, f2, poly, taper, trace, type Pt } from "./trace";
import "./serre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Serre botanique » (id aquarelle), refaite le 2026-12-12.
// Avant (1/2) : trois touffes et une etiquette qui cachaient le perso. Theme :
// une serre tropicale au petit matin. Emotion : l'air chaud, la vie partout.
//   - structure : la charpente de fer vert de la serre, deux montants et une
//     arche vitree en haut ; toutes les plantes s'y accrochent ;
//   - quatre coins : monsteras, palmes, feuilles de bananier, calculees ;
//   - fleurs : hibiscus roses et orchidees blanches, par grappes ;
//   - haut droite : l'etiquette d'email du jardinier (le rang) ;
//   - bas : le nom sur la grande etiquette de la collection.
// 2026-12-14, notes 2/3 : l'etiquette du nom « detonne », on voit mal le
// perso, les feuilles prennent trop de place et on voit mal la serre. Donc :
// plus d'etiquette, le nom est dore a la feuille sur la vitre du bas, sous la
// traverse de fer ; la charpente se voit (traverse rivetee, reflets sur les
// vitres) ; massifs du bas allages d'un tiers, toutes les feuilles
// plus petites.
// Notes du 14 au soir (3/3) : « descends la serre », la traverse coupait le bas
// des visages ; les coins font vides (ce qui gênait, c'etaient les plantes sur
// le visage, pas le nombre de plantes) ; le nom dore ne suit pas les couleurs de
// la carte. Donc : traverse et vitre du nom descendues sous le menton, tous les
// massifs remis (a peine plus petits), nom creme comme l'email des etiquettes.
// Animation : les feuillages respirent, deux papillons volettent, des poussieres
// de lumiere montent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

// ── Feuilles, dessinees pointe vers la droite, attache en (0, 0)
const HALF = [[0, 0], [0.04, 0.3], [0.2, 0.5], [0.42, 0.54], [0.64, 0.44], [0.84, 0.24], [1, 0]] as const;
/** Monstera : coeur decoupe jusqu'a la nervure */
function monstera(L: number) {
  const side = (s: number) => {
    const out: Pt[] = [];
    const edge = bez([[0, 0], [-L * 0.16, s * L * 0.62], [L * 0.62, s * L * 0.66], [L, 0]], 46);
    for (let i = 2; i < edge.length; i++) {
      const u = i / 46;
      const cut = u > 0.2 && u < 0.86 && i % 7 === 0;
      const [x, y] = edge[i];
      if (cut) {
        const mx = x - L * 0.12;
        out.push([x - 0.9, y, 1], [mx, y * 0.3, 1], [x + 0.9, y * 0.985, 1]);
      } else out.push([x, y]);
    }
    return out;
  };
  const a = side(-1);
  return { body: poly([[0, 0], ...a, ...side(1).reverse()]), dark: poly([[0, 0], ...side(1), [L, 0]]) };
}
/** Palme : folioles de chaque cote d'une tige courbe */
function palm(p: Pt[], n: number, len: number) {
  const pts = bez(p, n * 2);
  const lit: string[] = [];
  const dark: string[] = [];
  for (let i = 2; i < pts.length; i++) {
    const u = i / pts.length;
    const { t } = dir(pts, i);
    const a = Math.atan2(t[1], t[0]);
    const l = len * Math.sin(Math.PI * (0.16 + u * 0.8)) ** 0.7;
    for (const s of [-1, 1]) {
      const b = a + s * (1.12 - u * 0.5);
      const tip: Pt = [pts[i][0] + Math.cos(b) * l, pts[i][1] + Math.sin(b) * l + l * 0.12];
      const mid: Pt = [pts[i][0] + Math.cos(b - s * 0.22) * l * 0.5, pts[i][1] + Math.sin(b - s * 0.22) * l * 0.5];
      (s < 0 ? lit : dark).push(taper(bez([pts[i], mid, tip], 7), (v) => Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) ** 0.8 * len * 0.13));
    }
  }
  return { lit: lit.join(""), dark: dark.join(""), rib: taper(pts, (u) => 2 - u * 1.5) };
}
/** Bananier : longue lame nervuree, un peu dechiree */
function banana(L: number, W: number, bend: number) {
  const mid = bez([[0, 0], [L * 0.5, -bend * 0.3], [L, bend]], 30);
  const r = rng(L * 7);
  const side = (s: number) =>
    mid.map((q, i) => {
      const u = i / 30;
      const w = Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.06)) ** 0.6 * W * (i % 6 === 5 && u < 0.9 ? 0.55 + r() * 0.2 : 1);
      const { n } = dir(mid, i);
      return [q[0] + n[0] * w * s, q[1] + n[1] * w * s] as Pt;
    });
  const [a, b] = [side(-1), side(1)];
  const veins = mid.map((q, i) => (i % 2 && i < 28 ? `M${f2(q[0])} ${f2(q[1])} L${f2((a[i + 1][0] * 0.92 + q[0] * 0.08))} ${f2(a[i + 1][1] * 0.92 + q[1] * 0.08)} M${f2(q[0])} ${f2(q[1])} L${f2(b[i + 1][0] * 0.92 + q[0] * 0.08)} ${f2(b[i + 1][1] * 0.92 + q[1] * 0.08)}` : "")).join(" ");
  return { body: poly([...a, ...b.slice().reverse()]), dark: poly([...mid, ...b.slice().reverse()]), rib: taper(mid, (u) => 2.2 - u * 1.8), veins };
}
const MON = monstera(46);
const BAN = banana(92, 12.5, 26);
const PALM = palm([[0, 0], [36, -18], [76, 10]], 17, 25);
const PALM2 = palm([[0, 0], [30, -6], [58, 22]], 15, 19);

type Put = [k: "mon" | "ban" | "palm" | "fern" | "hib" | "orc", x: number, y: number, s: number, a: number, tone?: number];
/** Quatre massifs ; chacun est un calque qui se balance depuis son coin */
const TL: Put[] = [
  ["ban", -6, 18, 0.95, 62, 2], ["palm", -4, 2, 0.9, 28, 1], ["ban", 22, -10, 0.86, 22, 2], ["palm", 6, -6, 0.72, 74, 0], ["mon", -4, 46, 0.72, 48, 1], ["mon", 10, -4, 0.96, 30, 0], ["mon", 40, -8, 0.6, 44, 1],
  ["hib", 24, 18, 0.74, 10], ["orc", 8, 40, 0.62, -20], ["orc", 44, 8, 0.5, 30],
];
const TR: Put[] = [
  ["ban", 226, 10, 0.95, 116, 2], ["palm", 222, 0, 0.92, 152, 1], ["ban", 196, -10, 0.72, 158, 2], ["palm", 214, 52, 0.66, 122, 0], ["mon", 226, 66, 0.66, 142, 1], ["mon", 178, -8, 0.6, 128, 1],
];
const BL: Put[] = [
  ["palm", -4, 308, 1.1, -10, 2], ["ban", -6, 296, 1.1, -4, 1], ["palm", 60, 316, 0.8, -20, 1], ["palm", -4, 262, 1.05, -72, 2], ["ban", 4, 270, 0.96, -86, 2], ["palm", 6, 266, 1, -42, 1], ["fern", -2, 232, 0.9, -56, 0], ["ban", 20, 278, 0.74, -44, 1], ["mon", -6, 222, 0.8, -28, 1], ["mon", 4, 264, 1, -54, 0], ["fern", 30, 270, 0.8, -32, 0],
  ["hib", 18, 232, 0.96, -14], ["hib", 46, 250, 0.7, 40], ["orc", 6, 208, 0.6, 12],
];
const BR: Put[] = [
  ["palm", 224, 308, 1.1, -170, 2], ["ban", 226, 296, 1.1, -176, 1], ["palm", 160, 316, 0.8, -160, 1], ["palm", 224, 262, 1.05, -108, 2], ["ban", 216, 270, 0.96, -94, 2], ["palm", 214, 266, 0.95, -138, 1], ["fern", 222, 226, 0.9, -124, 0], ["ban", 200, 278, 0.74, -136, 1], ["mon", 226, 216, 0.74, -152, 1], ["mon", 214, 262, 1, -126, 0], ["fern", 190, 270, 0.8, -148, 0],
  ["orc", 200, 226, 0.78, 8], ["orc", 212, 206, 0.6, -24], ["hib", 180, 251, 0.76, 60],
];
/** Tous les massifs, a peine plus petits pour degager le visage */
const lighter = (put: Put[]): Put[] => put.map(([k, x, y, s, a, tone]) => [k, x, y, s * 0.92, a, tone]);
const MASSIFS: [string, Put[]][] = [["tl", lighter(TL)], ["tr", lighter(TR)], ["bl", lighter(BL)], ["br", lighter(BR)]];
const REF: Record<string, [string, string]> = { mon: ["vg-mon", "-12 -34 72 68"], ban: ["vg-ban", "-4 -24 104 60"], palm: ["vg-palm", "-6 -44 100 84"], fern: ["vg-fern", "-6 -30 80 70"], hib: ["vg-hib", "-24 -24 48 48"], orc: ["vg-orc", "-24 -24 48 48"] };

const MOTES = (() => {
  const r = rng(81);
  return Array.from({ length: 12 }, (_, i) => ({ x: 4 + r() * 92, y: 30 + r() * 55, s: 0.25 + r() * 0.35, t: 6 + r() * 6, d: -i * 0.9 }));
})();

/** Papillon : deux ailes qui battent */
const WING: Pt[] = [[0, 0, 1], [6, -12], [16, -16], [21, -10], [16, -1], [8, 1], [14, 6], [12, 14], [5, 12], [0, 3, 1]];

export function SerreDefs(): ReactElement {
  return (
    <>
      {["#8ed06a #2f8f4e #0d4a36", "#5fb567 #1f7046 #08352a", "#3c8f5c #14523c #052722"].map((c, i) => {
        const [a, b, e] = c.split(" ");
        return (
          <linearGradient key={i} id={`vg-l${i}`} gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="62" y2="26">
            <Stops s={[[0, e], [0.22, b], [0.6, a], [0.82, b], [1, e]]} />
          </linearGradient>
        );
      })}
      <linearGradient id="vg-iron" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#12392f"], [0.3, "#5d9a80"], [0.45, "#bfe2cf"], [0.6, "#3f7a62"], [1, "#0c2a22"]]} />
      </linearGradient>
      <linearGradient id="vg-glass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(255,255,240,0.6)"], [0.5, "rgba(214,244,226,0.16)"], [1, "rgba(255,250,214,0.4)"]]} />
      </linearGradient>
      <radialGradient id="vg-pink" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="22">
        <Stops s={[[0, "#8a0a3c"], [0.25, "#e0246c"], [0.7, "#ff6b9a"], [1, "#ffc0cf"]]} />
      </radialGradient>
      <radialGradient id="vg-white" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="20">
        <Stops s={[[0, "#e9a2d0"], [0.3, "#fbe6f3"], [0.75, "#ffffff"], [1, "#f3e6f4"]]} />
      </radialGradient>
      {/* Les feuilles prennent leur ton de --l (degrade) */}
      <symbol id="vg-mon" viewBox="-12 -34 72 68" overflow="visible">
        <path d="M0 0 Q-6 2 -12 0" stroke="#1d5a3a" strokeWidth="2.2" fill="none" />
        <path d={MON.body} stroke="#05231c" strokeWidth="0.9" strokeLinejoin="round" style={{ fill: "var(--l)" }} />
        <path d={MON.dark} fill="#032019" opacity="0.32" />
        <path d={`M0 0 H44 ${HALF.slice(2, 6).map(([u, v]) => `M${f2(u * 34)} 0 L${f2(u * 42 + 2)} ${f2(-v * 30)} M${f2(u * 34)} 0 L${f2(u * 42 + 2)} ${f2(v * 30)}`).join(" ")}`} stroke="#d6f0a8" strokeWidth="0.9" opacity="0.75" fill="none" />
      </symbol>
      <symbol id="vg-ban" viewBox="-4 -24 104 60" overflow="visible">
        <path d={BAN.body} stroke="#05231c" strokeWidth="0.8" style={{ fill: "var(--l)" }} />
        <path d={BAN.dark} fill="#032019" opacity="0.3" />
        <path d={BAN.veins} stroke="#eaffc0" strokeWidth="0.45" opacity="0.35" />
        <path d={BAN.rib} fill="#dff3ac" />
      </symbol>
      {[["vg-palm", "-6 -44 100 84", PALM], ["vg-fern", "-6 -30 80 70", PALM2]].map(([id, vb, p]) => {
        const q = p as ReturnType<typeof palm>;
        return (
          <symbol key={id as string} id={id as string} viewBox={vb as string} overflow="visible">
            <path d={q.dark} fill="#0d4a36" stroke="#05231c" strokeWidth="0.35" />
            <path d={q.lit} stroke="#05231c" strokeWidth="0.35" style={{ fill: "var(--l)" }} />
            <path d={q.rib} fill="#cfe89a" />
          </symbol>
        );
      })}
      <symbol id="vg-hib" viewBox="-24 -24 48 48" overflow="visible">
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={trace([[0, 0, 1], [-8, -7], [-11, -16], [-5, -22], [1, -20.4], [7, -22.4], [11.6, -15], [7, -6]])} fill="url(#vg-pink)" stroke="#7a0a34" strokeWidth="0.8" />
            <path d="M0 -2 V-16 M0 -3 L-5 -15 M0 -3 L6 -14" stroke="#b01350" strokeWidth="0.6" opacity="0.6" />
          </g>
        ))}
        <circle r="3.4" fill="#70082e" />
        <path d="M0 0 Q5 -5 11 -15" stroke="#fff1b8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {[[11, -16], [8.6, -13.6], [12.6, -13], [9, -17], [7, -11]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="#ffd23e" stroke="#b5750a" strokeWidth="0.3" />
        ))}
      </symbol>
      <symbol id="vg-orc" viewBox="-24 -24 48 48" overflow="visible">
        {[0, 120, 240].map((a) => (
          <path key={a} d={trace([[0, 0, 1], [-6, -8], [-5, -18], [0, -22], [5, -18], [6, -8]])} transform={`rotate(${a})`} fill="url(#vg-white)" stroke="#8f6a9a" strokeWidth="0.7" />
        ))}
        {[-64, 64].map((a) => (
          <path key={a} d={trace([[0, 0, 1], [-12, -7], [-13, -17], [-3, -21], [8, -19], [12, -11], [8, -4]])} transform={`rotate(${a})`} fill="url(#vg-white)" stroke="#8f6a9a" strokeWidth="0.7" />
        ))}
        <path d={trace([[0, -3], [-6, 1], [-5, 7], [0, 10], [5, 7], [6, 1]])} fill="#d0297e" stroke="#70103f" strokeWidth="0.7" />
        <circle cy="0" r="2.2" fill="#ffd23e" />
      </symbol>
      <symbol id="vg-house" viewBox="0 0 220 307">
        {/* Verriere : panneaux de verre entre l'arche et le bord */}
        <path d="M0 0 H220 V92 C206 34 164 10 110 10 C56 10 14 34 0 92 Z" fill="url(#vg-glass)" />
        <g fill="none" stroke="#0c2a22" strokeWidth="5">
          <path d="M5.4 307 V92 C16 38 60 10 110 10 C160 10 204 38 214.6 92 V307" />
        </g>
        <g fill="none" stroke="#4f8c72" strokeWidth="3.4">
          <path d="M5.4 307 V92 C16 38 60 10 110 10 C160 10 204 38 214.6 92 V307" />
          <path d="M110 10 V-4 M84 12.6 L78 -4 M136 12.6 L142 -4 M60 20 L48 -4 M160 20 L172 -4 M38 34 L18 2 M182 34 L202 2 M20 54 L-4 30 M200 54 L224 30" strokeWidth="2.2" />
        </g>
        <path d="M4.6 307 V92 C15 37 60 9.2 110 9.2 C160 9.2 204 37 213.8 92 V307" fill="none" stroke="#d3f0de" strokeWidth="0.9" opacity="0.8" />
        {/* Reflets du matin sur les vitres des cotes */}
        <path d="M14 120 L40 96 L40 104 L14 128 Z M14 140 L40 116 L40 119 L14 143 Z M180 170 L206 146 L206 154 L180 178 Z M180 190 L206 166 L206 169 L180 193 Z" fill="#fffbe6" opacity="0.32" />
        {/* La traverse basse : au-dessus, la verriere claire ; en dessous, la vitre sombre du nom */}
        <path d="M5.4 262 H214.6" fill="none" stroke="#0c2a22" strokeWidth="4.4" />
        <path d="M5.4 262 H214.6" fill="none" stroke="#4f8c72" strokeWidth="3" />
        <path d="M5.4 260.8 H214.6" fill="none" stroke="#d3f0de" strokeWidth="0.7" opacity="0.7" />
        {[30, 70, 110, 150, 190].map((x) => (
          <circle key={x} cx={x} cy="262" r="1.1" fill="#d3f0de" opacity="0.8" />
        ))}
      </symbol>
      <symbol id="vg-wing" viewBox="-2 -18 26 34" overflow="visible">
        <path d={trace(WING)} fill="#1f8fd0" stroke="#0a1c34" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M2 -1 L12 -11 M3 0 L14 -5 M2 3 L9 9" stroke="#9fe4ff" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="17" cy="-11" r="1.4" fill="#fff" />
      </symbol>
    </>
  );
}

export function Serre({ card }: P) {
  return (
    <div className="sk sk-vg">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vg-air" />
      <Layer>
        <use href="#vg-house" />
      </Layer>
      <i className="vg-pane" />
      {MASSIFS.map(([k, put]) => (
        <Layer key={k} className={`vg-bush vg-${k}`}>
          {put.map(([id, x, y, s, a, t = 0], i) => {
            const [ref, vb] = REF[id];
            const [vx, vy, vw, vh] = vb.split(" ");
            const flip = a > 90 || a < -90;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s} ${flip ? -s : s})`} style={{ "--l": `url(#vg-l${t})` } as CSSProperties}>
                <use href={`#${ref}`} x={vx} y={vy} width={vw} height={vh} />
              </g>
            );
          })}
        </Layer>
      ))}
      {MOTES.map((m, i) => (
        <i key={i} className="vg-mote" style={{ left: `${f2(m.x)}%`, top: `${f2(m.y)}%`, width: `${f2(m.s)}em`, height: `${f2(m.s)}em`, "--t": `${f2(m.t)}s`, "--d": `${f2(m.d)}s` } as CSSProperties} />
      ))}
      {[0, 1].map((b) => (
        <div key={b} className={`vg-fly ${b ? "is-b" : ""}`}>
          <svg viewBox="-24 -20 48 40" aria-hidden>
            {[1, -1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <g className="vg-flap">
                  <use href="#vg-wing" x="-2" y="-18" width="26" height="34" />
                </g>
              </g>
            ))}
            <path d="M0 -6 V10 M0 -6 q-2 -5 -5 -7 M0 -6 q2 -5 5 -7" stroke="#0a1c34" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      ))}
      <b className="vg-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.3, 4.6, 0.95) }}>
        {rankTxt(card.rank)}
      </b>
      <div className="vg-name fr-line" style={{ fontSize: fit(card.name, 1.9, 13, 1.15) }}>
        {card.name}
      </div>
      <div className="vg-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
