import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, f2, rad, taper, trace, type Pt } from "../trace";
import "./fete-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Matsuri » (id rpg), refaite le 2026-12-12.
// Avant (1/1) : quelques lanternes en haut, rien autour.
// Theme : la fete de quartier d'un soir d'ete au Japon. Emotion : l'insouciance.
//   - haut : deux guirlandes de lanternes de papier ; la grosse lanterne rouge
//     porte le rang ;
//   - gauche : le masque de renard et le moulin a vent ;
//   - droite : l'eventail rond et la poche aux poissons rouges ;
//   - bas : le comptoir du stand, son auvent raye et son rideau (le nom), des
//     dangos, une pomme d'amour.
// Animation : les lanternes se balancent et respirent, le moulin tourne, les
// poissons nagent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#2a0a1e";

/** Guirlandes : cordes, et lanternes pendues a la courbe */
const STRINGS: [Pt, Pt, Pt][] = [[[-6, 14], [60, 62], [124, -4]], [[96, -4], [160, 60], [226, 14]]];
const ROPES = STRINGS.map((c) => bez(c, 40));
const LANTERNS: { x: number; y: number; s: number; c: number }[] = [
  ...[7, 17, 27].map((i, k) => ({ x: ROPES[0][i][0], y: ROPES[0][i][1], s: 0.8 + (k === 1 ? 0.12 : 0), c: [1, 2, 0][k] })),
  ...[12, 22].map((i, k) => ({ x: ROPES[1][i][0], y: ROPES[1][i][1], s: 0.82, c: [1, 2][k] })),
];
const PAPER: [string, string, string][] = [["#ff5a4a", "#ffb08a", "#a8142c"], ["#ffc23a", "#fff0a8", "#c46a0c"], ["#ff8ac0", "#ffe0f0", "#b03078"]];
/** Petales de cerisier qui volent */
const PETALS = (() => {
  const r = rng(40);
  return Array.from({ length: 14 }, (_, i) => ({ x: i % 2 ? r() * 26 : 74 + r() * 26, t: 6 + r() * 5, d: -r() * 10, s: 0.5 + r() * 0.45 }));
})();
/** Auvent : bandes festonnees */
const AWNING = Array.from({ length: 11 }, (_, i) => {
  const x = -5 + i * 21;
  return `M${x} 246 H${x + 21} V262 a10.5 7 0 0 1 -21 0 Z`;
});

function Lantern({ c }: { c: number }) {
  const [a, b, d] = PAPER[c];
  return (
    <>
      <path d="M0 -20 V-14" stroke={INK} strokeWidth="1.6" />
      <path d="M0 16 V26 M-2.4 18 V27 M2.4 18 V27" stroke={d} strokeWidth="1.4" />
      <path d="M-13 1 C-13 -9 -8 -13 0 -13 C8 -13 13 -9 13 1 C13 10 8 14 0 14 C-8 14 -13 10 -13 1 Z" fill={a} stroke={INK} strokeWidth="1.7" />
      <path d="M-8 1 C-8 -9 -4 -12 0 -12 C4 -12 8 -9 8 1 C8 10 4 13 0 13 C-4 13 -8 10 -8 1 Z" fill={b} opacity="0.75" />
      <path d="M-11 -6 Q0 -3.4 11 -6 M-12.8 -1.4 Q0 1.4 12.8 -1.4 M-12.8 3.6 Q0 6.4 12.8 3.6 M-11 8.6 Q0 11.2 11 8.6" fill="none" stroke={d} strokeWidth="0.9" />
      <path d="M-6 -15.4 H6 V-11.4 H-6 Z M-6 12.4 H6 V16.4 H-6 Z" fill="#3a2018" stroke={INK} strokeWidth="1.2" />
    </>
  );
}

export function FeteDefs(): ReactElement {
  return (
    <>
      {PAPER.map((_, c) => (
        <symbol key={c} id={`mt-l${c}`} viewBox="-16 -22 32 52" overflow="visible">
          <Lantern c={c} />
        </symbol>
      ))}
      <linearGradient id="mt-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#d08a4a"], [0.4, "#a05a2a"], [1, "#5c2c14"]]} />
      </linearGradient>
      <linearGradient id="mt-cloth" gradientUnits="userSpaceOnUse" x1="0" y1="264" x2="0" y2="307">
        <Stops s={[[0, "#2c3f9c"], [1, "#16205c"]]} />
      </linearGradient>
      <symbol id="mt-mask" viewBox="-26 -32 52 60" overflow="visible">
        <path d="M-20 -8 Q-34 6 -30 30 M20 -8 Q34 6 30 30" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M-20 -8 Q-34 6 -30 30 M20 -8 Q34 6 30 30" fill="none" stroke="#e0283c" strokeWidth="2" strokeLinecap="round" />
        <path d={trace([[-21, -31, 1], [-9, -17], [0, -18.6], [9, -17], [21, -31, 1], [22, -12], [18, 4], [8, 18], [0, 25, 1], [-8, 18], [-18, 4], [-22, -12]])} fill="#fffaf2" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-19 -26 L-11.6 -15.6 Q-17 -13 -19 -9 Z M19 -26 L11.6 -15.6 Q17 -13 19 -9 Z" fill="#e0283c" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-15 -1 Q-9 -7 -4 1 Q-10 1 -15 -1 Z M15 -1 Q9 -7 4 1 Q10 1 15 -1 Z" fill={INK} stroke="#e0283c" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M0 -17 Q-3.4 -11 0 -5 Q3.4 -11 0 -17 Z M-19 6 Q-13 5 -10 8 M-16.4 10 Q-12 9 -9 11.6 M19 6 Q13 5 10 8 M16.4 10 Q12 9 9 11.6" fill="#e0283c" stroke="#e0283c" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-2.6 17 Q0 15.6 2.6 17 L0 20.4 Z" fill={INK} stroke={INK} strokeLinejoin="round" />
        <path d="M-16 -18 Q-19 -10 -17 -4" fill="none" stroke="#d8cfe0" strokeWidth="1.4" strokeLinecap="round" />
      </symbol>
      <symbol id="mt-fan" viewBox="-26 -26 52 78" overflow="visible">
        <path d="M-2.6 20 H2.6 L3.4 49 H-3.4 Z" fill="#e8c080" stroke={INK} strokeWidth="1.5" />
        <circle r="24" fill="#8ee0f0" stroke={INK} strokeWidth="2" />
        <path d="M-24 2 C-14 -8 -8 8 2 0 C10 -6 14 4 24 -2 A24 24 0 0 1 -24 2 Z" fill="#2a7fd0" stroke={INK} strokeWidth="1.1" />
        <path d="M-23 8 C-14 0 -8 14 2 7 C10 1 14 11 23 6" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="9" cy="-11" r="6.4" fill="#ff4a4a" stroke={INK} strokeWidth="1.1" />
        <path d={Array.from({ length: 13 }, (_, i) => { const a = rad(-150 + i * 20); return `M0 22 L${f2(Math.cos(a) * 23)} ${f2(Math.sin(a) * 23)}`; }).join(" ")} stroke={INK} strokeWidth="0.5" opacity="0.4" />
      </symbol>
      <symbol id="mt-bag" viewBox="-18 -34 36 58" overflow="visible">
        <path d="M0 -14 Q-12 -26 0 -36 Q12 -26 0 -14" fill="none" stroke={INK} strokeWidth="3.4" />
        <path d="M0 -14 Q-12 -26 0 -36 Q12 -26 0 -14" fill="none" stroke="#e0283c" strokeWidth="1.8" />
        <path d="M-7 -19 L0 -13 L7 -19 L4 -11 C15 -6 18 4 16 12 C14 21 7 23 0 23 C-7 23 -14 21 -16 12 C-18 4 -15 -6 -4 -11 Z" fill="#c8f4ff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-16 4 Q-8 1 0 4 T16 4 C17 8 16.8 10 16 12 C14 21 7 23 0 23 C-7 23 -14 21 -16 12 C-16.8 10 -17 8 -16 4 Z" fill="#4cc4ec" opacity="0.75" />
        <path d="M-12 1 C-12.6 5 -12 9 -10.6 12" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </symbol>
      <symbol id="mt-koi" viewBox="-8 -5 16 10" overflow="visible">
        <path d="M-3 0 L-8 -4 Q-6.6 0 -8 4 Z" fill="#ff8a3a" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M7 0 C5 -4 -1 -4 -4 0 C-1 4 5 4 7 0 Z" fill="#ff4a2a" stroke={INK} strokeWidth="0.9" />
        <circle cx="4" cy="-0.8" r="0.8" fill={INK} />
      </symbol>
      <symbol id="mt-mill" viewBox="-20 -20 40 40" overflow="visible">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0 0 C1 -8 7 -16 13 -15 C13 -8 8 -2 0 0 Z" transform={`rotate(${i * 45})`} fill={["#ff4a5e", "#ffd23f", "#35c8d8", "#fffaf2"][i % 4]} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        ))}
        <circle r="2.8" fill="#ffd23f" stroke={INK} strokeWidth="1.2" />
      </symbol>
      <symbol id="mt-ropes" viewBox="0 0 220 307">
        {ROPES.map((r, i) => (
          <path key={i} d={taper(r, () => 1.8)} fill={INK} />
        ))}
      </symbol>
      <symbol id="mt-stall" viewBox="0 0 220 307">
        <path d="M-6 252 H226 V312 H-6 Z" fill="url(#mt-cloth)" stroke={INK} strokeWidth="1.8" />
        {/* Motif de vagues du rideau */}
        <path
          d={Array.from({ length: 36 }, (_, i) => { const [x, y] = [(i % 12) * 20 + (Math.floor(i / 12) % 2) * 10 - 6, 278 + Math.floor(i / 12) * 12]; return [8, 5, 2].map((r) => `M${x - r} ${y} a${r} ${r} 0 0 1 ${r * 2} 0`).join(" "); }).join(" ")}
          fill="none"
          stroke="#5a78e0"
          strokeWidth="1"
          opacity="0.6"
        />
        <path d="M74 262 V312 M146 262 V312" stroke="#0c1440" strokeWidth="1.6" />
        {AWNING.map((d, i) => (
          <path key={i} d={d} fill={i % 2 ? "#fffaf2" : "#e0283c"} stroke={INK} strokeWidth="1.6" />
        ))}
        <path d="M-6 241 H226 V248.6 H-6 Z" fill="url(#mt-wood)" stroke={INK} strokeWidth="1.6" />
        {/* Dangos */}
        <g transform="translate(50 236) rotate(12)">
          <path d="M0 8 V-38" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M0 8 V-38" stroke="#e8c080" strokeWidth="1.8" strokeLinecap="round" />
          {["#8ed06a", "#fffaf2", "#ff9ac0"].map((c, i) => (
            <g key={c}>
              <circle cy={-6 - i * 11} r="6.2" fill={c} stroke={INK} strokeWidth="1.6" />
              <path d={`M-3.4 ${-8 - i * 11} a4 4 0 0 1 3 -2`} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
        {/* Pomme d'amour */}
        <g transform="translate(168 234) rotate(-10)">
          <path d="M0 8 V-14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M0 8 V-14" stroke="#e8c080" strokeWidth="2.2" strokeLinecap="round" />
          <path d={trace([[0, -33], [8, -36], [14, -28], [11, -15], [0, -10], [-11, -15], [-14, -28], [-8, -36]])} fill="#e0183c" stroke={INK} strokeWidth="1.8" />
          <path d="M-9 -29 Q-9 -22 -6 -18" fill="none" stroke="#ffc0c8" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </symbol>
    </>
  );
}

export function Fete({ card }: P) {
  return (
    <div className="sk sk-mt">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="mt-dusk" />
      <Layer>
        <use href="#mt-ropes" />
      </Layer>
      {LANTERNS.map((l, i) => (
        <div key={i} className="mt-lamp" style={{ left: `${f2(l.x / 2.2)}%`, top: `${f2(l.y / 3.07)}%`, "--s": l.s, "--i": i, "--c": PAPER[l.c][0] } as CSSProperties}>
          <i />
          <svg viewBox="-16 -22 32 52" aria-hidden>
            <use href={`#mt-l${l.c}`} x="-16" y="-22" width="32" height="52" />
          </svg>
        </div>
      ))}
      <div className="mt-lamp mt-rank" style={{ "--s": 1.85, "--i": 2, "--c": "#ff5a4a" } as CSSProperties} title="Rang de favori AniList">
        <i />
        <svg viewBox="-16 -22 32 52" aria-hidden>
          <use href="#mt-l0" x="-16" y="-22" width="32" height="52" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.6, 4.6, 1.12) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="mt-it mt-mill">
        <svg viewBox="-20 -20 40 84" aria-hidden>
          <path d="M0 0 V64" stroke={INK} strokeWidth="4" />
          <path d="M0 0 V64" stroke="#e8c080" strokeWidth="2.2" />
          <g className="mt-spin">
            <use href="#mt-mill" x="-20" y="-20" width="40" height="40" />
          </g>
        </svg>
      </div>
      <div className="mt-it mt-mask">
        <svg viewBox="-26 -32 52 60" aria-hidden>
          <use href="#mt-mask" x="-26" y="-32" width="52" height="60" />
        </svg>
      </div>
      <div className="mt-it mt-fan">
        <svg viewBox="-26 -26 52 78" aria-hidden>
          <use href="#mt-fan" x="-26" y="-26" width="52" height="78" />
        </svg>
      </div>
      <div className="mt-it mt-bag">
        <svg viewBox="-18 -34 36 58" aria-hidden>
          <use href="#mt-bag" x="-18" y="-34" width="36" height="58" />
          {[0, 1].map((i) => (
            <g key={i} className={`mt-koi mt-koi${i}`}>
              <use href="#mt-koi" x="-8" y="-5" width="16" height="10" />
            </g>
          ))}
        </svg>
      </div>
      <Layer>
        <use href="#mt-stall" />
      </Layer>
      {PETALS.map((b, i) => (
        <svg key={i} className="mt-petal" viewBox="-6 -6 12 12" style={{ left: `${f2(b.x)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s` } as CSSProperties} aria-hidden>
          <path d="M0 6 C-7 1 -5 -5 -1.4 -6 L0 -4 L1.4 -6 C5 -5 7 1 0 6 Z" fill="#ffc0dc" stroke="#c04a86" strokeWidth="1" />
        </svg>
      ))}
      <div className="mt-name fr-line" style={{ fontSize: fit(card.name, 2.6, 11.5, 1.35) }}>
        {card.name}
      </div>
      <div className="mt-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
