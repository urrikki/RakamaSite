import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./laque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Laque japonaise » (id estampe), version du 2026-12-08.
// Un kakemono, rouleau de soie suspendu a un clou sur un mur de laque
// noire : baguette du haut, cordon, bordure de brocart d'or, l'image
// montee au centre, le nom calligraphie dessous et un sceau rouge qui
// porte le jour en chiffre japonais. Le rouleau se balance a peine ; une
// branche de cerisier en maki-e entre par le coin et perd ses petales.
// Reprise du 2026-12-13, depuis la version du matin du 12 (4/2, puis « 10 fois
// plus belle » que celle du soir) : Sigeir trouvait trop de noir autour, Urrikki
// voulait des branches aussi en haut a droite. Le rouleau prend toute la
// largeur, l'image va presque d'un bord a l'autre, et deux branches entrent
// par les coins opposes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const KANJI = ["一", "二", "三", "四", "五", "六", "七"];
const PETALS = (() => {
  const r = rng(77);
  return Array.from({ length: 9 }, () => ({ x: r() < 0.5 ? 2 + r() * 22 : 196 + r() * 22, t: 7 + r() * 5, d: -r() * 12, a: r() * 360 }));
})();
const PETAL = "M0 -3.4 C2 -3.4 3 -1 2.2 1 C1.6 2.6 0.6 3.4 0 2.4 C-0.6 3.4 -1.6 2.6 -2.2 1 C-3 -1 -2 -3.4 0 -3.4 Z";

export function LaqueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kk-wall" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#1a1210"], [0.5, "#0a0606"], [1, "#160e0a"]]} />
      </linearGradient>
      <linearGradient id="kk-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0b8"], [0.35, "#d8a840"], [0.7, "#8a5a14"], [1, "#e8c870"]]} />
      </linearGradient>
      <pattern id="kk-brocade" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#5a1a1e" />
        <path d="M6 1 L11 6 L6 11 L1 6 Z" fill="none" stroke="#c89a40" strokeWidth="0.5" />
        <circle cx="6" cy="6" r="1.2" fill="#c89a40" />
        <circle cx="0" cy="0" r="1" fill="#8a5a24" />
        <circle cx="12" cy="12" r="1" fill="#8a5a24" />
      </pattern>
      <linearGradient id="kk-silk" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#efe4cc"], [1, "#e0d0ae"]]} />
      </linearGradient>
      <symbol id="kk-scene" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#kk-wall)" />
        {/* Clou et cordon */}
        <circle cx="110" cy="5" r="2" fill="url(#kk-gold)" />
      </symbol>
      <symbol id="kk-scroll" viewBox="0 0 220 307">
        <path d="M110 4 L14 14 M110 4 L206 14" stroke="#c8a060" strokeWidth="0.8" />
        {/* Brocart puis soie, sur toute la largeur */}
        <rect x="2" y="15" width="216" height="275" fill="#000" opacity="0.5" transform="translate(2 3)" />
        <rect x="2" y="15" width="216" height="275" fill="url(#kk-brocade)" />
        <rect x="6" y="24" width="208" height="258" fill="url(#kk-silk)" />
        <path d="M6 230 H214" stroke="#2a1a10" strokeWidth="1.2" />
        <path d="M6 24.6 H214" stroke="#2a1a10" strokeWidth="1.2" />
        {/* Baguettes */}
        <rect x="6" y="11" width="208" height="6" rx="3" fill="#120a08" />
        <rect x="1" y="10" width="7" height="8" rx="2" fill="url(#kk-gold)" />
        <rect x="212" y="10" width="7" height="8" rx="2" fill="url(#kk-gold)" />
        <rect x="4" y="281" width="212" height="9" rx="4.5" fill="#120a08" />
        <rect x="-2" y="280" width="9" height="11" rx="3" fill="url(#kk-gold)" />
        <rect x="213" y="280" width="9" height="11" rx="3" fill="url(#kk-gold)" />
        {/* Sceau rouge */}
        <rect x="182" y="240" width="24" height="24" rx="2" fill="#b8141e" />
        <rect x="184" y="242" width="20" height="20" rx="1" fill="none" stroke="#f2d0c0" strokeWidth="0.6" />
      </symbol>
      {/* Branches de cerisier en maki-e, en bas a gauche et en haut a droite */}
      <symbol id="kk-branch" viewBox="0 0 220 307" overflow="visible">
        <path d="M-6 228 C14 216 26 196 24 174 M16 198 C28 190 34 180 33 170 M-6 190 C6 186 14 180 16 172" fill="none" stroke="url(#kk-gold)" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M226 6 C204 16 192 34 194 56 M202 34 C190 40 184 50 186 62 M226 44 C214 46 206 52 204 62" fill="none" stroke="url(#kk-gold)" strokeWidth="1.7" strokeLinecap="round" />
        {[[24, 174], [33, 170], [16, 172], [10, 202], [21, 190], [194, 56], [186, 62], [204, 62], [207, 28], [196, 40]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-2.7" rx="1.9" ry="2.7" fill="#f8cbd6" stroke="#c98a9a" strokeWidth="0.25" transform={`rotate(${a})`} />
            ))}
            <circle r="1.05" fill="url(#kk-gold)" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Laque({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kk">
      <Layer>
        <use href="#kk-scene" />
      </Layer>
      <Layer className="kk-live">
        {PETALS.map((p, i) => (
          <g key={i} transform={`translate(${p.x.toFixed(1)} 0)`}>
            <path className="kk-petal" style={{ "--t": `${p.t.toFixed(1)}s`, "--d": `${p.d.toFixed(1)}s`, "--a": `${p.a.toFixed(0)}deg` } as CSSProperties} d={PETAL} fill="#f6c8d4" />
          </g>
        ))}
      </Layer>
      <div className="kk-swing">
        <Layer>
          <use href="#kk-scroll" />
        </Layer>
        <Win x={6} y={25.2} w={208} h={204.2}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer>
          <use href="#kk-branch" />
        </Layer>
        <div className="kk-name fr-line" style={{ fontSize: fit(card.name, 1.25, 12, 0.8) }}>
          {card.name}
        </div>
        <div className="kk-anime fr-line">{card.anime || "—"}</div>
        <div className="kk-rank">{rankTxt(card.rank)}</div>
        <div className="kk-day" title={`Jour ${d} sur 7`}>
          {KANJI[d - 1]}
        </div>
      </div>
    </div>
  );
}
