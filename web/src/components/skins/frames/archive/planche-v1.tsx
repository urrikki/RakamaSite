import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2, poly, type Pt } from "../trace";
import "./planche-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Planche de manga » (id ticket), refaite le 2026-12-12.
// Avis : Urrikki 3/5 (« chiant que l'animation soit saccadee »), Sigeir 1/5. Le
// grain de papier jaunissait le perso et une marge l'enfermait : retires.
// Theme : la page couleur d'un shonen, au moment ou le heros entre en scene.
// Emotion : la montee d'adrenaline.
//   - tout le tour : traits de vitesse a l'encre qui foncent vers le perso ;
//   - coins : trames de points ;
//   - cote droit : l'onomatopee ゴゴゴ (le grondement), en couleur ;
//   - haut gauche : cartouche de narration (l'anime) ;
//   - bas : une case d'encre taillee en biais, d'un bord a l'autre, et le nom
//     crie dans une bulle a pointes ; le rang dans le coin.
// Animation : les traits filent en continu, sans a-coup ; les trois syllabes
// enflent l'une apres l'autre ; la bulle respire.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const C: Pt = [110, 138];
/** Traits de vitesse : coins effiles, du bord de la carte jusqu'a une ellipse autour du perso */
function speed(seed: number, n: number): string {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = ((i + r() * 0.9) / n) * Math.PI * 2;
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    const out = 1.12 * Math.min(Math.abs((dx > 0 ? 220 - C[0] : C[0]) / dx), Math.abs((dy > 0 ? 307 - C[1] : C[1]) / dy));
    const k = 0.98 + r() ** 2 * 0.5;
    const inn = k / Math.hypot(dx / 86, dy / 112);
    if (inn > out - 8) continue;
    const w = 0.4 + r() ** 2 * 3;
    const [bx, by] = [C[0] + dx * out, C[1] + dy * out];
    d += poly([[bx - dy * w, by + dx * w], [C[0] + dx * inn, C[1] + dy * inn], [bx + dy * w, by - dx * w]]);
  }
  return d;
}
const BLACK = [speed(1907, 150), speed(2207, 150)];
const WHITE = [speed(311, 64), speed(733, 64)];

/** Case du bas, taillee en biais ; rayons blancs derriere le nom */
const PANEL = "M-4 250 L224 234 V311 H-4 Z";
const RAYS = (() => {
  const r = rng(58);
  return Array.from({ length: 74 }, (_, i) => {
    const a = ((i + r() * 0.8) / 74) * Math.PI * 2;
    const w = 0.4 + r() * 1.5;
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    return poly([[106 + dx * 150 - dy * w * 2.4, 273 + dy * 150 + dx * w * 2.4], [106 + dx * 60, 273 + dy * 18], [106 + dx * 150 + dy * w * 2.4, 273 + dy * 150 - dx * w * 2.4]]);
  }).join("");
})();
/** Bulle criee : pointes irregulieres, cotes creux */
const SHOUT = (() => {
  const r = rng(29);
  const n = 30;
  const at = (a: number, k: number): Pt => [106 + Math.cos(a) * 88 * k, 272 + Math.sin(a) * 21.5 * k];
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = ((i + 1) / n) * Math.PI * 2;
    const tip = at(a, 1.1 + r() * 0.2);
    const next = at(b, 1.1);
    const low = at((a + b) / 2, 0.93);
    d += i ? ` L${f2(tip[0])} ${f2(tip[1])}` : `M${f2(tip[0])} ${f2(tip[1])}`;
    d += ` Q${f2(tip[0] + (low[0] - tip[0]) * 0.75)} ${f2(tip[1] + (low[1] - tip[1]) * 0.75)} ${f2(low[0])} ${f2(low[1])} Q${f2(low[0] + (next[0] - low[0]) * 0.25)} ${f2(low[1] + (next[1] - low[1]) * 0.25)} ${f2(next[0])} ${f2(next[1])}`;
  }
  return `${d} Z`;
})();

const GO = [
  { x: 196, y: 66, s: 30, a: 10 },
  { x: 199, y: 112, s: 38, a: -5 },
  { x: 194, y: 166, s: 47, a: 8 },
];

/** Trame : points de plus en plus gros vers le coin */
const tone = (cx: number, cy: number, R: number) => {
  let d = "";
  for (let j = -1; j < 46; j++)
    for (let i = -1; i < 34; i++) {
      const x = i * 4.6 + (j % 2 ? 2.3 : 0);
      const y = j * 2.3;
      const px = cx ? 220 - x : x;
      const py = cy ? 307 - y : y;
      const k = 1 - Math.hypot(x, y) / R;
      if (k <= 0.05) continue;
      const r = f2(1.75 * Math.min(1, k * 1.15));
      d += `M${f2(px - +r)} ${f2(py)} a${r} ${r} 0 1 0 ${f2(+r * 2)} 0 a${r} ${r} 0 1 0 ${f2(-r * 2)} 0 `;
    }
  return d;
};
const TONES = [tone(0, 0, 74), tone(1, 0, 62)].join(" ");

export function PlancheDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pm-fire" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6a0"], [0.35, "#ffd21f"], [0.62, "#ff8a1a"], [1, "#e4122a"]]} />
      </linearGradient>
      <clipPath id="pm-clip">
        <path d={PANEL} />
      </clipPath>
      {BLACK.map((d, i) => (
        <symbol key={i} id={`pm-speed${i}`} viewBox="0 0 220 307" overflow="visible">
          <path d={WHITE[i]} fill="#fff" />
          <path d={d} fill="#0d0c0f" />
        </symbol>
      ))}
      <symbol id="pm-tones" viewBox="0 0 220 307">
        <path d={TONES} fill="#0d0c0f" />
      </symbol>
      <symbol id="pm-panel" viewBox="0 0 220 307">
        <path d={PANEL} fill="#fff" stroke="#fff" strokeWidth="9" />
        <path d={PANEL} fill="#0d0c0f" />
        <g clipPath="url(#pm-clip)">
          <path d={RAYS} fill="#e4122a" />
        </g>
        <path d="M-4 245.6 L224 229.6" stroke="#0d0c0f" strokeWidth="2.2" />
      </symbol>
      <symbol id="pm-shout" viewBox="0 0 220 307" overflow="visible">
        <path d={SHOUT} fill="#0d0c0f" transform="translate(2.4 3)" />
        <path d={SHOUT} fill="#fff" stroke="#0d0c0f" strokeWidth="2.2" strokeLinejoin="miter" strokeMiterlimit="6" />
      </symbol>
    </>
  );
}

export function Planche({ card }: P) {
  return (
    <div className="sk sk-pm">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#pm-tones" />
      </Layer>
      {[0, 1].map((i) => (
        <Layer key={i} className="pm-speed">
          <use href={`#pm-speed${i}`} />
        </Layer>
      ))}
      {GO.map((g, i) => (
        <div key={i} className="pm-go" style={{ left: `${g.x / 2.2}%`, top: `${g.y / 3.07}%`, "--i": i, "--a": `${g.a}deg` } as CSSProperties}>
          <svg viewBox="-30 -30 60 60" style={{ width: `${(g.s / 10) * 1.5}em` }} aria-hidden>
            {["pm-k3", "pm-k2", "pm-k1"].map((c) => (
              <text key={c} className={`pm-k ${c}`} textAnchor="middle" y="14.5">
                ゴ
              </text>
            ))}
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#pm-panel" />
      </Layer>
      <div className="pm-voice">
        <Layer>
          <use href="#pm-shout" />
        </Layer>
        <div className="pm-name" style={{ fontSize: fit(card.name, 2.05, 13, 1.12) }}>
          {card.name}
        </div>
      </div>
      <div className="pm-narr fr-line">{card.anime || "—"}</div>
      <div className="pm-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
    </div>
  );
}
