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
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const KANJI = ["一", "二", "三", "四", "五", "六", "七"];
const PETALS = (() => {
  const r = rng(77);
  return Array.from({ length: 9 }, () => {
    // Les petales de droite tombent depuis la branche du haut
    const left = r() < 0.5;
    return { x: left ? 2 + r() * 22 : 196 + r() * 22, y: left ? 170 : 40, t: 7 + r() * 5, d: -r() * 12, a: r() * 360 };
  });
})();
const PETAL = "M0 -3.4 C2 -3.4 3 -1 2.2 1 C1.6 2.6 0.6 3.4 0 2.4 C-0.6 3.4 -1.6 2.6 -2.2 1 C-3 -1 -2 -3.4 0 -3.4 Z";

const BRANCH = (
  <>
    <path d="M-6 250 C20 240 30 220 26 196 M18 222 C30 214 32 204 30 196 M-6 290 C10 286 22 278 24 266" fill="none" stroke="url(#kk-gold)" strokeWidth="1.6" strokeLinecap="round" />
    {[[26, 196], [30, 210], [14, 234], [24, 264], [8, 284]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-2.6" rx="1.8" ry="2.6" fill="#f6c8d4" transform={`rotate(${a})`} />
        ))}
        <circle r="1" fill="url(#kk-gold)" />
      </g>
    ))}
  </>
);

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
        {/* Branches de cerisier en maki-e, sur le mur : en bas a gauche, et la meme en haut a droite
            (demande d'Urrikki du 2026-12-12 : « pour faire moins vide ») */}
        {BRANCH}
        <g transform="rotate(180 110 153.5)">{BRANCH}</g>
        {/* Clou et cordon */}
        <circle cx="110" cy="5" r="2" fill="url(#kk-gold)" />
      </symbol>
      <symbol id="kk-scroll" viewBox="0 0 220 307">
        <path d="M110 5 L40 18 M110 5 L180 18" stroke="#c8a060" strokeWidth="0.8" />
        {/* Brocart puis soie */}
        <rect x="30" y="18" width="160" height="272" fill="#000" opacity="0.5" transform="translate(3 3)" />
        <rect x="30" y="18" width="160" height="272" fill="url(#kk-brocade)" />
        <rect x="38" y="28" width="144" height="250" fill="url(#kk-silk)" />
        <rect x="44" y="36" width="132" height="174" fill="none" stroke="#2a1a10" strokeWidth="1.4" />
        <path d="M38 222 H182" stroke="#c8b088" strokeWidth="0.4" />
        {/* Baguettes */}
        <rect x="24" y="14" width="172" height="6" rx="3" fill="#120a08" />
        <rect x="20" y="13" width="6" height="8" rx="2" fill="url(#kk-gold)" />
        <rect x="194" y="13" width="6" height="8" rx="2" fill="url(#kk-gold)" />
        <rect x="22" y="286" width="176" height="9" rx="4.5" fill="#120a08" />
        <rect x="16" y="285" width="8" height="11" rx="3" fill="url(#kk-gold)" />
        <rect x="196" y="285" width="8" height="11" rx="3" fill="url(#kk-gold)" />
        {/* Sceau rouge */}
        <rect x="150" y="238" width="22" height="22" rx="2" fill="#b8141e" />
        <rect x="152" y="240" width="18" height="18" rx="1" fill="none" stroke="#f2d0c0" strokeWidth="0.6" />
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
            <path className="kk-petal" style={{ "--t": `${p.t.toFixed(1)}s`, "--d": `${p.d.toFixed(1)}s`, "--a": `${p.a.toFixed(0)}deg`, "--y": `${p.y}px` } as CSSProperties} d={PETAL} fill="#f6c8d4" />
          </g>
        ))}
      </Layer>
      <div className="kk-swing">
        <Layer>
          <use href="#kk-scroll" />
        </Layer>
        <Win x={44} y={36} w={132} h={174}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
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
