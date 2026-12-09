import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, frameMask, rankTxt, rng } from "./kit";
import "./tresor.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tresor des rois » (id epiphanie), version 4 du 2026-12-09.
// On garde l'idee qui plaisait (les armoiries) et on lui donne vie.
// Theme : le blason d'un roi pose sur son tresor. Emotion : la richesse,
// l'or qui brille a la lueur des bougies.
// Elements qui vont ensemble :
//   - le velours bleu roi seme de lys d'or, ou passe une vague de lumiere ;
//   - l'ecu borde d'or et cloute, ou se loge le perso (l'image couvre
//     toute la carte : le joueur la reduit pour la faire entrer dans l'ecu) ;
//   - la couronne a sept fleurons sur son bonnet de velours rouge : le
//     rang est grave sur la plaque emaillee du bandeau, les perles des
//     fleurons s'allument avec les jours ;
//   - les lambrequins rouges et or qui ondulent de part et d'autre ;
//   - deux tas de pieces d'or et de pierres dans les coins du bas, d'ou
//     monte une poussiere d'or ;
//   - la banderole cramoisie qui porte le nom et l'anime.
// Animation : lumiere sur les lys, eclats sur les pierres de la couronne
// et sur les pieces, poussiere d'or qui monte, lambrequins qui ondulent,
// reflet de l'or qui suit la souris.
// Ancienne version : frames/archive/tresor-v3.tsx (image dans l'ecu fixe).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);

const SHIELD = "M28 54 H192 V150 C192 204 154 236 110 250 C66 236 28 204 28 150 Z";
const MASK = frameMask(SHIELD);
const CROWN = "M46 52 L46 22 L56 36 L67 14 L77 34 L88 10 L99 32 L110 6 L121 32 L132 10 L143 34 L153 14 L164 36 L174 22 L174 52 Z";
const CAP = "M50 48 C50 22 80 13 110 13 C140 13 170 22 170 48 Z";
const TIPS: Pt[] = [[46, 22], [67, 14], [88, 10], [110, 6], [132, 10], [153, 14], [174, 22]];
const BAND_GEMS: [number, string][] = [[60, "#c8102e"], [78, "#1a8a4a"], [142, "#1a8a4a"], [160, "#c8102e"]];
const PLAQUE = "M92 51 C92 45.6 98 44.2 110 44.2 C122 44.2 128 45.6 128 51 C128 56.4 122 57.8 110 57.8 C98 57.8 92 56.4 92 51 Z";
const RIBBON = "M10 258 L32 252 Q110 270 188 252 L210 258 L201 271 L210 284 L188 282 Q110 300 32 282 L10 284 L19 271 Z";
const FLEUR =
  "M0 -6 C2.4 -3.4 2.4 -0.6 0 1.4 C-2.4 -0.6 -2.4 -3.4 0 -6 Z M-1 1.4 C-3 -1 -6 -1 -5.4 1.6 C-4.6 3 -3 2 -2 1.6 Z M1 1.4 C3 -1 6 -1 5.4 1.6 C4.6 3 3 2 2 1.6 Z M-3 2.6 H3 V3.6 H-3 Z M-0.8 3.6 H0.8 L0 6 Z";
/** Lambrequin : volutes qui descendent le long de l'ecu (cote gauche, miroir a droite) */
const MANTLE =
  "M46 48 C20 52 8 72 14 96 C18 112 30 110 30 100 C30 90 20 92 22 84 C26 70 36 74 32 88 C40 76 38 64 46 60 Z M14 104 C4 128 6 158 18 178 C26 190 36 184 32 172 C28 162 20 168 18 158 C16 140 28 136 30 150 C34 132 26 118 14 104 Z M20 188 C14 206 20 224 34 234 C42 238 46 230 40 224 C34 218 30 224 28 216 C26 206 34 204 38 212 C38 198 30 192 20 188 Z";
const GLINT = "M0 -5 Q0.5 -0.5 5 0 Q0.5 0.5 0 5 Q-0.5 0.5 -5 0 Q-0.5 -0.5 0 -5 Z";

/** Point d'une courbe de Bezier cubique */
function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}
/** Clous d'or le long de la bordure de l'ecu (flanc droit puis courbe, et leur miroir) */
const STUDS: Pt[] = (() => {
  const right: Pt[] = [[192, 78], [192, 104], [192, 130]];
  for (const t of [0.12, 0.38, 0.64, 0.88]) right.push(cubic([192, 150], [192, 204], [154, 236], [110, 250], t));
  return [...right, ...right.map(([x, y]) => [220 - x, y] as Pt)];
})();

/** Tas de pieces d'or et de pierres, en monticule, du fond vers l'avant */
type Coin = { x: number; y: number; rx: number; tilt: number; gem: string | null };
const GEMS = ["#d0122e", "#1a9a52", "#2a52e0"];
function pile(cx: number, seed: number): Coin[] {
  const r = rng(seed);
  const out: Coin[] = [];
  for (let i = 0; i < 64; i++) {
    const h = Math.sqrt(r());
    const y = 311 - (1 - h) * 50;
    const half = 46 * h;
    out.push({ x: cx + (r() * 2 - 1) * half, y, rx: (3.8 + r() * 1.8) * (0.8 + h * 0.4), tilt: (r() - 0.5) * 34, gem: r() < 0.12 ? GEMS[i % 3] : null });
  }
  return out.sort((a, b) => a.y - b.y);
}
const PILE_X = [12, 208];
const PILES = PILE_X.map((x, k) => pile(x, k ? 1066 : 61));
/** Eclats sur les pieces du haut de chaque tas */
const COIN_GLINTS: Pt[] = PILES.flatMap((p) => p.filter((c) => c.y > 286 && !c.gem && Math.abs(c.x - 110) < 92).slice(0, 4).map((c) => [c.x + 1.5, c.y - 1] as Pt));

/** Poussiere d'or qui monte des tas */
const MOTES = (() => {
  const r = rng(1066);
  return Array.from({ length: 16 }, (_, i) => ({
    x: i % 2 ? 182 + r() * 32 : 6 + r() * 32,
    y: 290 - r() * 14,
    s: 0.5 + r() * 0.8,
    t: 5 + r() * 4,
    d: -r() * 9,
    w: (r() - 0.5) * 12,
  }));
})();

export function TresorDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ze-velvet" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#2242a8"], [0.55, "#10205e"], [1, "#040a22"]]} />
      </radialGradient>
      <linearGradient id="ze-gold" x1="0" y1="0" x2="0.4" y2="1">
        <Stops s={[[0, "#fff4c2"], [0.22, "#f0c75a"], [0.45, "#9a6614"], [0.62, "#e8b848"], [0.78, "#f7d77c"], [1, "#7a4a0c"]]} />
      </linearGradient>
      <linearGradient id="ze-goldu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="18" y2="30" spreadMethod="reflect">
        <Stops s={[[0, "#7a4a0c"], [0.3, "#f0c75a"], [0.5, "#fff4c2"], [0.7, "#d9a43a"], [1, "#6a3e08"]]} />
      </linearGradient>
      <radialGradient id="ze-coin" cx="0.38" cy="0.3" r="0.8">
        <Stops s={[[0, "#fff6cc"], [0.3, "#f2c650"], [0.7, "#b07a18"], [1, "#6a420a"]]} />
      </radialGradient>
      <radialGradient id="ze-red" cx="0.35" cy="0.3" r="0.9">
        <Stops s={[[0, "#f0384c"], [0.45, "#b0122a"], [0.8, "#6e0616"], [1, "#40020c"]]} />
      </radialGradient>
      <radialGradient id="ze-cap" cx="0.4" cy="0.25" r="0.85">
        <Stops s={[[0, "#e0304a"], [0.5, "#8a0a20"], [1, "#3a020a"]]} />
      </radialGradient>
      <radialGradient id="ze-heap" cx="0.5" cy="0.62" r="0.5">
        <Stops s={[[0, "#c8902a"], [0.55, "#7a4c0e"], [0.82, "rgba(58,34,4,0.85)"], [1, "rgba(58,34,4,0)"]]} />
      </radialGradient>
      <pattern id="ze-lys" width="22" height="24" patternUnits="userSpaceOnUse">
        <path d={FLEUR} transform="translate(11 12) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 24) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 24) scale(0.9)" fill="#f0c75a" />
      </pattern>
      <clipPath id="ze-clip">
        <path d={SHIELD} />
      </clipPath>
      <clipPath id="ze-out">
        <path d={`${FULL} ${SHIELD}`} clipRule="evenodd" />
      </clipPath>

      {/* Velours seme de lys autour de l'ecu */}
      <symbol id="ze-field" viewBox="0 0 220 307">
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-velvet)" />
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-lys)" opacity="0.14" />
      </symbol>

      {/* Lambrequin, velours rouge borde d'or, avec un pli de lumiere */}
      <symbol id="ze-mantle" viewBox="0 0 220 307" overflow="visible">
        <path d={MANTLE} fill="#000" opacity="0.35" transform="translate(1.5 2.5)" />
        <path d={MANTLE} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.4" strokeLinejoin="round" />
        <path d={MANTLE} fill="none" stroke="#ff8a96" strokeWidth="0.5" opacity="0.35" transform="translate(-0.7 -0.7)" />
      </symbol>

      {/* Ecu, couronne, tresor et banderole */}
      <symbol id="ze-arms" viewBox="0 0 220 307">
        {/* Ombre interieure de l'ecu */}
        <g clipPath="url(#ze-clip)" fill="none" stroke="#000">
          <path d={SHIELD} strokeWidth="14" opacity="0.18" />
          <path d={SHIELD} strokeWidth="6" opacity="0.25" />
        </g>
        {/* Bordure d'or de l'ecu, double, et ses clous */}
        <path d={SHIELD} fill="none" stroke="#2a1804" strokeWidth="7.4" />
        <path d={SHIELD} fill="none" stroke="url(#ze-goldu)" strokeWidth="5.4" />
        <path d={SHIELD} fill="none" stroke="#fff4c2" strokeWidth="0.6" opacity="0.7" />
        {STUDS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={f2(x)} cy={f2(y)} r="1.9" fill="url(#ze-coin)" stroke="#4a2a06" strokeWidth="0.4" />
            <circle cx={f2(x - 0.6)} cy={f2(y - 0.6)} r="0.55" fill="#fff" opacity="0.8" />
          </g>
        ))}

        {/* Tresor : pieces vues de biais (tranche, face, filet) et pierres */}
        {PILES.map((p, k) => (
          <g key={k}>
            <ellipse cx={PILE_X[k]} cy="309" rx="54" ry="56" fill="url(#ze-heap)" />
            {p.map((c, i) => (
              <g key={i} transform={`translate(${f2(c.x)} ${f2(c.y)}) rotate(${f2(c.tilt)})`}>
                {c.gem ? (
                  <>
                    <ellipse cy="0.8" rx="3.2" ry="2.4" fill="#000" opacity="0.4" />
                    <ellipse rx="3.2" ry="2.4" fill={c.gem} stroke="#1a0a04" strokeWidth="0.4" />
                    <path d="M-3.2 0 L-1.2 -1.4 H1.2 L3.2 0 M-1.2 -1.4 L0 2.4 L1.2 -1.4" stroke="#fff" strokeWidth="0.3" opacity="0.45" fill="none" />
                    <ellipse cx="-1" cy="-1" rx="0.9" ry="0.5" fill="#fff" opacity="0.8" />
                  </>
                ) : (
                  <>
                    <ellipse cy="1.1" rx={f2(c.rx)} ry={f2(c.rx * 0.42)} fill="#5a3606" />
                    <ellipse rx={f2(c.rx)} ry={f2(c.rx * 0.42)} fill="url(#ze-coin)" stroke="#5a3606" strokeWidth="0.35" />
                    <ellipse rx={f2(c.rx * 0.68)} ry={f2(c.rx * 0.28)} fill="none" stroke="#fff2b0" strokeWidth="0.3" opacity="0.55" />
                  </>
                )}
              </g>
            ))}
          </g>
        ))}

        {/* Couronne sur son bonnet de velours */}
        <path d={CAP} fill="url(#ze-cap)" />
        <path d="M70 46 C72 30 88 20 104 18" stroke="#ff8a9a" strokeWidth="0.8" fill="none" opacity="0.35" />
        <path d={CROWN} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={CROWN} fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M56 36 L56 46 M77 34 L77 46 M99 32 L99 46 M121 32 L121 46 M143 34 L143 46 M164 36 L164 46" stroke="#7a4a0c" strokeWidth="0.5" opacity="0.6" />
        <rect x="44" y="44" width="132" height="14" rx="2" fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth="0.8" />
        <path d="M46 46.6 H174 M46 55.4 H174" stroke="#4a2a06" strokeWidth="0.4" opacity="0.6" />
        {BAND_GEMS.map(([x, c]) => (
          <g key={x}>
            <ellipse cx={x} cy="51" rx="4.4" ry="3.4" fill={c} stroke="#4a2a06" strokeWidth="0.6" />
            <ellipse cx={x - 1.2} cy="50" rx="1.4" ry="0.9" fill="#fff" opacity="0.7" />
          </g>
        ))}
        {/* Plaque emaillee du rang */}
        <path d={PLAQUE} fill="#2a0208" stroke="#2a1804" strokeWidth="2.2" />
        <path d={PLAQUE} fill="url(#ze-cap)" stroke="url(#ze-gold)" strokeWidth="1.2" />

        {/* Banderole du nom */}
        <path d={RIBBON} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={RIBBON} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M32 252 L39 266 M188 252 L181 266 M32 282 L39 270 M188 282 L181 270" stroke="#3a0208" strokeWidth="0.8" opacity="0.6" />
        <path d="M38 256.4 Q110 274.6 182 256.4 M38 278 Q110 296 182 278" fill="none" stroke="url(#ze-gold)" strokeWidth="0.4" opacity="0.7" />
      </symbol>
    </>
  );
}

export function Tresor({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ze">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Velours, puis la vague de lumiere qui passe sur les lys */}
      <Layer>
        <use href="#ze-field" />
      </Layer>
      <Layer className="ze-wave">
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-lys)" />
      </Layer>

      {/* Lambrequins qui ondulent, derriere l'ecu */}
      <Layer>
        <g clipPath="url(#ze-out)">
          <use className="ze-mantle" href="#ze-mantle" />
          <g transform="translate(220 0) scale(-1 1)">
            <use className="ze-mantle ze-mantle-r" href="#ze-mantle" />
          </g>
        </g>
      </Layer>

      <Layer>
        <use href="#ze-arms" />
      </Layer>

      <Layer className="ze-live">
        {/* Perles des fleurons : les d premieres brillent */}
        {TIPS.map(([x, y], i) => (
          <g key={i} className={i < d ? "ze-pearl on" : "ze-pearl"} style={{ "--i": i } as CSSProperties}>
            <circle cx={x} cy={y} r="3.6" fill={i < d ? "#fffbe8" : "#5a4a3a"} stroke="#4a2a06" strokeWidth="0.6" />
            {i < d && <circle cx={x - 1} cy={y - 1} r="1.1" fill="#fff" />}
          </g>
        ))}
        {/* Eclats sur les pierres de la couronne et sur les pieces */}
        {[...BAND_GEMS.map(([x]) => [x + 2, 49] as Pt), ...COIN_GLINTS].map(([x, y], i) => (
          <path key={i} className="ze-glint" style={{ "--i": i } as CSSProperties} transform={`translate(${f2(x)} ${f2(y)})`} d={GLINT} fill="#fff" />
        ))}
        {/* Poussiere d'or */}
        {MOTES.map((m, i) => (
          <circle key={`m${i}`} className="ze-mote" style={{ "--t": `${f2(m.t)}s`, "--d": `${f2(m.d)}s`, "--w": `${f2(m.w)}px` } as CSSProperties} cx={f2(m.x)} cy={f2(m.y)} r={f2(m.s)} />
        ))}
      </Layer>
      <i className="fr-sheen" style={{ "--fr-mask": MASK } as CSSProperties} />

      <div className="ze-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <div className="ze-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ze-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
