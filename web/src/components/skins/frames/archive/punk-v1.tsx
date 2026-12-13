import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { disc, f2, poly, star, taper, bez, trace, type Pt } from "../trace";
import "./punk-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fanzine punk » (id cassette), refaite le 2026-12-12.
// Avant (4/2 et 1/1) : le collage plaisait ; la photocopie en deux tons rendait
// le perso dur a reconnaitre.
// Theme : la couverture d'un fanzine colle a la main. Emotion : la rage joyeuse.
// Le perso reste en couleurs ; tout le collage vient des bords :
//   - papiers dechires noir, jaune, rose et journal, sur les quatre cotes ;
//   - haut droite : le crane a crete ; haut gauche : le rang dans un eclat ;
//   - cotes : epingles a nourrice, badges, eclair, damier ;
//   - bas : la cassette dont les bobines tournent, le nom en lettres
//     decoupees.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#120c14";

/** Papier dechire : contour subdivise et tremble */
function torn(pts: Pt[], amp: number, seed: number) {
  const r = rng(seed);
  const out: Pt[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / 4.6));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      out.push([a[0] + (b[0] - a[0]) * u + (r() - 0.5) * amp, a[1] + (b[1] - a[1]) * u + (r() - 0.5) * amp]);
    }
  });
  return poly(out);
}
type Sheet = { p: Pt[]; c: string; k?: string };
/** Du fond vers l'avant ; k : motif pose dessus */
const SHEETS: Sheet[] = [
  { p: [[-9, -9], [229, -9], [229, 30], [176, 22], [120, 30], [64, 20], [-9, 34]], c: "#ffe11a" },
  { p: [[-9, 30], [26, 26], [30, 92], [20, 150], [27, 214], [-9, 226]], c: "#f0e8d6", k: "bk-news" },
  { p: [[229, 60], [196, 66], [202, 118], [191, 168], [198, 226], [229, 232]], c: "#f0e8d6", k: "bk-news" },
  { p: [[-9, -9], [92, -9], [70, 16], [34, 40], [12, 76], [-9, 84]], c: "#1c1620", k: "bk-dots" },
  { p: [[229, -9], [128, -9], [150, 12], [186, 34], [206, 70], [229, 80]], c: "#ff2d8a", k: "bk-dotd" },
  { p: [[-9, 190], [18, 198], [34, 226], [74, 244], [128, 238], [176, 246], [200, 218], [229, 206], [229, 316], [-9, 316]], c: "#ffe11a", k: "bk-dotd" },
  { p: [[-9, 236], [52, 246], [112, 254], [164, 248], [229, 240], [229, 316], [-9, 316]], c: "#1c1620" },
  { p: [[-9, 262], [60, 256], [140, 264], [229, 254], [229, 290], [150, 296], [70, 288], [-9, 296]], c: "#ff2d8a" },
];
const CUT = SHEETS.map((s, i) => ({ ...s, white: torn(s.p, 4.4, 10 + i), top: torn(s.p, 3, 40 + i) }));

/** Colonnes de journal : lignes de texte figurees */
const NEWS = (() => {
  const r = rng(4);
  let d = "";
  for (let y = 4; y < 60; y += 3.4) {
    let x = 1;
    while (x < 58) {
      const w = 2 + r() * 6;
      d += `M${f2(x)} ${y} h${f2(Math.min(w, 59 - x))} `;
      x += w + 1.4;
    }
  }
  return d;
})();
/** Epingle a nourrice : fil plie, tete, ressort */
const PIN = "M-16 3 H13 M-16 3 C-21 3 -21 -4 -16 -4 C-12 -4 -13 1 -16 0 M-15 -4 L13 -3.4";

const FONTS = ["'Bangers', cursive", "'Abril Fatface', serif", "'Special Elite', monospace", "'Permanent Marker', cursive", "'Playfair Display', serif", "'Limelight', serif", "'Bodoni Moda', serif", "'Cinzel', serif"];
const SWATCHES = [["#ffffff", "#111111"], ["#111111", "#ffffff"], ["#ffe11a", "#111111"], ["#f0e8d6", "#c41a1a"], ["#2340e0", "#ffffff"], ["#ffffff", "#e0157a"], ["#12b8a8", "#111111"]];
/** Une lettre de lettre anonyme : police, couleurs, angle, decoupe irreguliere */
function letters(name: string, seed: number) {
  const r = rng(seed ^ 0x5bd1e995);
  return [...name].map((ch, i) => {
    const [bg, fg] = SWATCHES[Math.floor(r() * SWATCHES.length)];
    const c = Array.from({ length: 4 }, () => r() * 9);
    const style = {
      fontFamily: FONTS[Math.floor(r() * FONTS.length)],
      background: bg,
      color: fg,
      rotate: `${f2((r() - 0.5) * 14)}deg`,
      fontSize: `${f2(0.92 + r() * 0.26)}em`,
      textTransform: r() < 0.5 ? "uppercase" : "none",
      clipPath: `polygon(${f2(c[0])}% 0, 100% ${f2(c[1])}%, ${f2(100 - c[2])}% 100%, 0 ${f2(100 - c[3])}%)`,
      "--i": i,
    } as CSSProperties;
    return { ch, style };
  });
}

export function PunkDefs(): ReactElement {
  return (
    <>
      <linearGradient id="bk-steel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [0.45, "#aab4c8"], [1, "#586078"]]} />
      </linearGradient>
      <pattern id="bk-news" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)">
        <path d={NEWS} stroke="#3a3238" strokeWidth="1.3" opacity="0.75" />
        <path d="M2 26 H56 V31 H2 Z" fill="#1c1620" />
      </pattern>
      <pattern id="bk-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="3.5" cy="3.5" r="1.7" fill="#ff2d8a" />
      </pattern>
      <pattern id="bk-dotd" width="6.4" height="6.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="3.2" cy="3.2" r="1.35" fill="#1c1620" opacity="0.55" />
      </pattern>
      <symbol id="bk-sheets" viewBox="0 0 220 307">
        {CUT.map((s, i) => (
          <g key={i}>
            <path d={s.white} fill={INK} opacity="0.5" transform="translate(1.6 2.4)" />
            <path d={s.white} fill="#fff" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
            <path d={s.top} fill={s.c} />
            {s.k && <path d={s.top} fill={`url(#${s.k})`} />}
          </g>
        ))}
        {/* Damier en ruban adhesif */}
        {[["translate(204 88) rotate(64)", 0], ["translate(12 178) rotate(80)", 1]].map(([t, j]) => (
          <g key={j} transform={t as string}>
            <path d="M-30 -6 H30 V6 H-30 Z" fill="#fff" stroke={INK} strokeWidth="1.5" />
            <path d={Array.from({ length: 20 }, (_, i) => (i % 2 ? "" : `M${-30 + i * 3} -6 h3 v4 h-3 Z M${-27 + i * 3} -2 h3 v4 h-3 Z M${-30 + i * 3} 2 h3 v4 h-3 Z`)).join(" ")} fill={INK} />
          </g>
        ))}
        {/* Eclair */}
        <path d="M22 88 L4 116 H15 L8 138 L30 108 H19 L27 88 Z" fill="#ffe11a" stroke={INK} strokeWidth="4.6" strokeLinejoin="round" />
        <path d="M22 88 L4 116 H15 L8 138 L30 108 H19 L27 88 Z" fill="#ffe11a" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
        {/* Badges */}
        <g transform="translate(205 130)">
          <circle r="13" fill="#12b8a8" stroke={INK} strokeWidth="2" />
          <circle r="10" fill="#ffe11a" stroke={INK} strokeWidth="1.2" />
          <path d="M-4 -2 v-3 M4 -2 v-3 M-5.4 2 Q0 8 5.4 2" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M-9.6 -5 A11 11 0 0 1 -3 -10.6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g transform="translate(206 164)">
          <circle r="11" fill="#e0183c" stroke={INK} strokeWidth="2" />
          <path d={star(starPts(0, 0.4, 5, 8.4, 3.8))} fill="#fff" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M-8 -4 A9 9 0 0 1 -2.6 -8.4" stroke="#ffc0c8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      </symbol>
      <symbol id="bk-pin" viewBox="-22 -8 44 14" overflow="visible">
        <path d={PIN} fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d={PIN} fill="none" stroke="#d6dcec" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 -7 C20 -7 22 -3 22 0 C22 4 18 6 11 5.4 Z" fill="url(#bk-steel)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      </symbol>
      <symbol id="bk-skull" viewBox="-28 -38 56 66" overflow="visible">
        {/* Crete */}
        {[-62, -38, -14, 10, 34].map((a, i) => (
          <path key={a} d={taper(bez([[0, -8], [2, -22], [(i - 2) * 1.6, -40]], 10), (u) => 12 * (1 - u) + 0.3)} transform={`rotate(${a + 14})`} fill={i % 2 ? "#ff2d8a" : "#12d8c0"} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
        ))}
        <path d={trace([[0, -18], [13, -15], [18, -3], [14.6, 7], [9, 10, 1], [9, 19], [0, 21], [-9, 19], [-9, 10, 1], [-14.6, 7], [-18, -3], [-13, -15]])} fill="#fffaf0" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d={trace([[-12.6, -2], [-8, -6.4], [-2.6, -3], [-4, 3.4], [-9.6, 5]]) + trace([[12.6, -2], [8, -6.4], [2.6, -3], [4, 3.4], [9.6, 5]])} fill={INK} />
        <path d="M0 4 L-2.6 9 H2.6 Z M-5.6 13 V20 M-2 13 V21 M2 13 V21 M5.6 13 V20 M-8.6 13 H8.6" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={disc(-8, -1, 1.4) + disc(7.6, -1, 1.4)} fill="#ff2d8a" />
        <path d="M11 -13.6 L14 -6 M13.6 -11 L10.4 -8.6" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
      </symbol>
      <symbol id="bk-tape" viewBox="-34 -22 68 44" overflow="visible">
        <rect x="-33" y="-21" width="66" height="42" rx="3.4" fill="#2340e0" stroke={INK} strokeWidth="2.4" />
        <rect x="-28" y="-17" width="56" height="27" rx="2" fill="#fffaf0" stroke={INK} strokeWidth="1.5" />
        <path d="M-28 -6 H28 V-2 H-28 Z" fill="#ff2d8a" />
        <path d="M-28 -2 H28 V2 H-28 Z" fill="#ffe11a" />
        <path d="M-23 -10 H23" stroke={INK} strokeWidth="0.9" />
        <rect x="-18" y="-6.6" width="36" height="13.2" rx="6.6" fill={INK} />
        <path d="M-20 21 L-17 12 H17 L20 21 Z" fill="#1a2ca8" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={disc(-11, 17, 1.4) + disc(11, 17, 1.4) + disc(-30, -18, 1) + disc(30, -18, 1) + disc(-30, 17, 1) + disc(30, 17, 1)} fill="#c8d0f0" />
      </symbol>
      <symbol id="bk-reel" viewBox="-6 -6 12 12" overflow="visible">
        <circle r="5.2" fill="#fffaf0" stroke={INK} strokeWidth="1" />
        <path d={[0, 60, 120, 180, 240, 300].map((a) => `M${f2(Math.cos((a * Math.PI) / 180) * 2.4)} ${f2(Math.sin((a * Math.PI) / 180) * 2.4)} L${f2(Math.cos((a * Math.PI) / 180) * 4.6)} ${f2(Math.sin((a * Math.PI) / 180) * 4.6)}`).join(" ")} stroke={INK} strokeWidth="1.4" />
        <circle r="2" fill={INK} />
      </symbol>
      <symbol id="bk-burst" viewBox="-32 -32 64 64" overflow="visible">
        <path d={star(starPts(0, 0, 13, 31, 21))} fill="#fff" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d={star(starPts(0, 0, 13, 26, 18.4))} fill="#e0183c" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function Punk({ card, seed }: P) {
  const name = card.name.length > 24 ? `${card.name.slice(0, 23)}…` : card.name;
  const words = letters(name, seed);
  return (
    <div className="sk sk-bk">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#bk-sheets" />
      </Layer>
      <div className="bk-it bk-skull">
        <svg viewBox="-28 -38 56 66" aria-hidden>
          <use href="#bk-skull" x="-28" y="-38" width="56" height="66" />
        </svg>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`bk-it bk-pin bk-pin${i}`}>
          <svg viewBox="-22 -8 44 14" aria-hidden>
            <use href="#bk-pin" x="-22" y="-8" width="44" height="14" />
          </svg>
        </div>
      ))}
      <div className="bk-it bk-tape">
        <svg viewBox="-34 -22 68 44" aria-hidden>
          <use href="#bk-tape" x="-34" y="-22" width="68" height="44" />
          {[-11, 11].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <g className="bk-reel">
                <use href="#bk-reel" x="-6" y="-6" width="12" height="12" />
              </g>
            </g>
          ))}
        </svg>
      </div>
      <div className="bk-it bk-rank" title="Rang de favori AniList">
        <svg viewBox="-32 -32 64 64" aria-hidden>
          <use href="#bk-burst" x="-32" y="-32" width="64" height="64" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.7, 4.4, 1.05) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="bk-name" style={{ fontSize: `${f2(Math.max(1.2, Math.min(2.7, 23.5 / Math.max(name.length, 1))))}em` }} aria-label={card.name}>
        {words.map((l, i) =>
          l.ch === " " ? (
            <i key={i} />
          ) : (
            <span key={i} aria-hidden style={l.style}>
              {l.ch}
            </span>
          ),
        )}
      </div>
      <div className="bk-anime">
        <span className="fr-line">{card.anime || "—"}</span>
      </div>
    </div>
  );
}
