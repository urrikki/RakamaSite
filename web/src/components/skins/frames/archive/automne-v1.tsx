import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./automne-v1.css";

// ─────────────────────────────────────────────────────────────
// ARCHIVE : ancienne Foret d'automne (2026-12-08), gardee de cote a la demande
// d'Urrikki au cas ou la nouvelle version ne plairait pas. Non branchee.
// Pour la remettre : importer AutomneV1 et AutomneV1Defs a la place d'Automne.
// Image plein cadre dans la lumiere d'octobre : deux branches d'erable
// entrent par les coins du haut, des feuilles tombent sans fin le long des
// bords, et le nom est grave dans une planche de bois clouee en bas.
// Le rang pend a une etiquette de ficelle, le jour est un gland grave.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Feuille d'erable centree sur (0, 0), environ 20 u de large */
const MAPLE =
  "M0 -10 L2.2 -5 L6.5 -7.5 L5.2 -2.2 L10 -1.2 L6.2 2.2 L7.4 5.4 L2.4 4.2 L1 9 L0 7.6 L-1 9 L-2.4 4.2 L-7.4 5.4 L-6.2 2.2 L-10 -1.2 L-5.2 -2.2 L-6.5 -7.5 L-2.2 -5 Z";
const LEAF_COLORS = ["#e8501c", "#f08a1e", "#c8281c", "#f2b530", "#a8361a"];
const PLANK = "M8 247 L212 241 L213 268 L211 296 L7 300 L9 274 Z";

/** Feuilles accrochees aux branches : [x, y, angle, echelle, couleur] */
const HANG: [number, number, number, number, number][] = [
  [26, 22, -30, 1.1, 0], [48, 12, 20, 0.9, 1], [14, 50, -60, 0.95, 2], [66, 26, 40, 0.75, 3], [36, 40, 10, 0.8, 4],
  [194, 24, 30, 1.1, 1], [172, 12, -20, 0.9, 0], [206, 52, 60, 0.95, 3], [154, 28, -40, 0.75, 2], [184, 42, -10, 0.8, 4],
];

/** Feuilles qui tombent, surtout le long des bords */
const FALL = (() => {
  const r = rng(1123);
  return Array.from({ length: 11 }, (_, i) => {
    const side = i % 3;
    const x = side === 0 ? 6 + r() * 34 : side === 1 ? 180 + r() * 34 : 40 + r() * 140;
    return { x, s: 0.55 + r() * 0.5, c: i % LEAF_COLORS.length, t: 7 + r() * 6, d: -r() * 13, dx: (r() - 0.5) * 50 };
  });
})();

export function AutomneV1Defs(): ReactElement {
  return (
    <>
      <radialGradient id="ka-vig" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "rgba(255,170,60,0)"], [0.55, "rgba(255,150,40,0.05)"], [0.85, "rgba(120,40,8,0.55)"], [1, "rgba(50,14,2,0.85)"]]} />
      </radialGradient>
      <linearGradient id="ka-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c08048"], [0.45, "#9a5c2c"], [1, "#6a3a18"]]} />
      </linearGradient>
      <symbol id="ka-leaf" viewBox="-11 -11 22 22" overflow="visible">
        <path d={MAPLE} />
        <path d="M0 9 V-6 M0 1 L5 -2 M0 1 L-5 -2 M0 -2 L3 -6 M0 -2 L-3 -6" fill="none" stroke="rgba(60,20,0,0.45)" strokeWidth="0.5" />
      </symbol>
      <symbol id="ka-frame" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#ka-vig)" />
        {/* Branches */}
        <g fill="none" stroke="#3a2210" strokeLinecap="round">
          <path d="M-4 6 C20 14 40 16 70 30 M30 18 C34 30 30 40 16 52 M44 22 C48 14 52 10 50 6" strokeWidth="3" />
          <path d="M224 8 C200 14 180 18 152 32 M190 18 C188 30 194 40 206 54 M176 22 C172 14 170 10 172 6" strokeWidth="3" />
        </g>
        {/* Planche clouee */}
        <path d={PLANK} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={PLANK} fill="url(#ka-wood)" stroke="#3a1e0a" strokeWidth="1" />
        <path d="M14 256 C60 252 120 254 206 250 M12 262 C80 258 150 262 208 258 M10 282 C70 286 140 282 210 284 M12 290 C90 292 150 288 208 290" fill="none" stroke="#5a3214" strokeWidth="0.5" opacity="0.7" />
        <ellipse cx="60" cy="274" rx="5" ry="2.2" fill="none" stroke="#5a3214" strokeWidth="0.5" opacity="0.6" />
        <path d="M9 274 L211 268" stroke="#4a2810" strokeWidth="0.6" opacity="0.6" />
        {[[18, 252], [202, 247], [18, 290], [202, 286]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="2.4" fill="#2a2a2a" />
            <circle cx={x - 0.6} cy={y - 0.6} r="0.9" fill="#9a9a9a" />
          </g>
        ))}
        {/* Etiquette du rang, pendue a une ficelle */}
        <path d="M84 0 L84 14" stroke="#d8c090" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function AutomneV1({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ka">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ka-frame" />
      </Layer>
      <Layer className="ka-live">
        {/* Feuilles des branches : elles frissonnent */}
        {HANG.map(([x, y, a, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <g className="ka-shiver" style={{ "--i": i } as CSSProperties}>
              <use href="#ka-leaf" x="-11" y="-11" width="22" height="22" fill={LEAF_COLORS[c]} />
            </g>
          </g>
        ))}
        {FALL.map((f, i) => (
          <g key={`f${i}`} transform={`translate(${f.x.toFixed(1)} 0)`}>
            <g
              className="ka-fall"
              style={{ "--t": `${f.t.toFixed(1)}s`, "--d": `${f.d.toFixed(1)}s`, "--dx": `${f.dx.toFixed(0)}px` } as CSSProperties}
            >
              <use href="#ka-leaf" x="-11" y="-11" width="22" height="22" transform={`scale(${f.s.toFixed(2)})`} fill={LEAF_COLORS[f.c]} />
            </g>
          </g>
        ))}
        {/* Etiquette du rang */}
        <g className="ka-tag">
          <path d="M70 14 H98 L104 22 L98 30 H70 Z" fill="#f2e2c0" stroke="#8a6a3a" strokeWidth="0.8" />
          <circle cx="98" cy="22" r="1.6" fill="#8a6a3a" />
        </g>
      </Layer>
      <div className="ka-rank">{rankTxt(card.rank)}</div>
      <div className="ka-day" title={`Jour ${d} sur 7`}>
        <svg viewBox="-12 -14 24 30" aria-hidden>
          <path d="M-9 -4 C-9 -12 9 -12 9 -4 Z" fill="#6a3a18" />
          <path d="M-9 -4 C-9 -11 9 -11 9 -4" fill="none" stroke="#3a1e0a" strokeWidth="0.8" />
          <path d="M-7 -4 C-7 8 0 13 0 13 C0 13 7 8 7 -4 Z" fill="#c8862e" />
          <path d="M0 -12 V-15" stroke="#3a1e0a" strokeWidth="1.4" />
        </svg>
        <b>{d}</b>
      </div>
      <div className="ka-name fr-line" style={{ fontSize: fit(card.name, 1.4, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="ka-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
