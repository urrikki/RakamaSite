import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import { f2, rad, trace, type Pt } from "../trace";
import "./steampunk-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Steampunk » (id blueprint), refaite le 2026-12-12.
// Le cyanotype (2/2) ne disait pas « steampunk ». Theme : la salle des machines
// d'un dirigeable. Emotion : la puissance, tout tourne autour du perso.
//   - coins : deux trains d'engrenages de laiton qui s'engrenent pour de vrai
//     (meme module, vitesses en rapport du nombre de dents) ;
//   - cotes et haut : une tuyauterie de cuivre bridee qui relie les engrenages,
//     le volant rouge de la vanne et le manometre ;
//   - haut droite : le manometre porte le rang ;
//   - bas : la plaque rivetee du constructeur, d'un bord a l'autre, avec le nom.
// Animation : les engrenages tournent, l'aiguille tremble, la vapeur s'echappe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Engrenage : module 4 (diametre primitif = 4 x dents), ajoure de bras */
function gear(n: number, arms: number): string {
  const R = n * 2;
  const p: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = (Math.PI * 2) / n;
    for (const [u, r] of [[-0.27, R - 2.5], [-0.15, R + 2], [0.15, R + 2], [0.27, R - 2.5]]) p.push(`${f2(Math.cos(a + u * k) * r)} ${f2(Math.sin(a + u * k) * r)}`);
  }
  let d = `M${p.join(" L")} Z`;
  const [r0, r1] = [R * 0.3, R * 0.74];
  for (let i = 0; i < arms; i++) {
    const at = (a: number, r: number) => `${f2(Math.cos(a) * r)} ${f2(Math.sin(a) * r)}`;
    const [a0, a1] = [(i / arms) * Math.PI * 2, ((i + 1) / arms) * Math.PI * 2];
    const [e1, e0] = [3.2 / r1, 3.2 / r0];
    d += ` M${at(a0 + e1, r1)} A${f2(r1)} ${f2(r1)} 0 0 1 ${at(a1 - e1, r1)} L${at(a1 - e0, r0)} A${f2(r0)} ${f2(r0)} 0 0 0 ${at(a0 + e0, r0)} Z`;
  }
  return d;
}
const GEARS: Record<number, number> = { 24: 6, 18: 5, 12: 4, 10: 4, 9: 3 };
/** centre, dents, sens, matiere, decalage d'une demi dent pour l'engrenement */
const at = (c: Pt, a: number, n0: number, n1: number): Pt => [c[0] + Math.cos(rad(a)) * (n0 + n1) * 2, c[1] + Math.sin(rad(a)) * (n0 + n1) * 2];
const G1: Pt = [6, 10];
const G4: Pt = [214, 236];
const TRAIN: { c: Pt; n: number; s: 1 | -1; m: string; o: number }[] = [
  { c: G1, n: 24, s: 1, m: "sm-brass", o: 0 },
  { c: at(G1, 5, 24, 10), n: 10, s: -1, m: "sm-copper", o: 5 },
  { c: at(G1, 84, 24, 9), n: 9, s: -1, m: "sm-steel", o: 84 },
  { c: G4, n: 18, s: -1, m: "sm-brass", o: 0 },
  { c: at(G4, -108, 18, 12), n: 12, s: 1, m: "sm-copper", o: -108 },
];

/** Tuyau : des traits superposes font le cylindre */
function Pipe({ d, w }: { d: string; w: number }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#000" strokeWidth={w + 5} opacity="0.28" transform="translate(1.6 2.4)" />
      {([["#1d0b04", 1.16], ["#6b2c12", 1], ["#a34e22", 0.78], ["#d27c40", 0.52], ["#f4b478", 0.26], ["#ffe6c4", 0.09]] as [string, number][]).map(([c, k], i) => (
        <path key={i} d={d} stroke={c} strokeWidth={w * k} transform={i > 1 ? `translate(${f2(-w * 0.04 * i)} ${f2(-w * 0.03 * i)})` : undefined} />
      ))}
    </g>
  );
}
/** Bride boulonnee */
const Flange = ({ x, y, w, v = false }: { x: number; y: number; w: number; v?: boolean }) => (
  <g transform={`translate(${x} ${y}) ${v ? "" : "rotate(-90)"}`}>
    <rect x={-w / 2} y="-3.4" width={w} height="6.8" rx="1.2" fill="url(#sm-band)" stroke="#1d0b04" strokeWidth="0.8" />
    {[-0.36, 0.36].map((k) => (
      <circle key={k} cx={w * k} cy="0" r="1.3" fill="#f7dfa4" stroke="#3a2208" strokeWidth="0.5" />
    ))}
  </g>
);
const RIVETS: Pt[] = [...Array.from({ length: 15 }, (_, i) => [12 + i * 14, 254] as Pt), ...Array.from({ length: 15 }, (_, i) => [12 + i * 14, 302] as Pt)];
const PLATE: Pt[] = [[-4, 250, 1], [52, 250, 1], [62, 244, 1], [158, 244, 1], [168, 250, 1], [224, 250, 1], [224, 312, 1], [-4, 312, 1]];

export function SteampunkDefs(): ReactElement {
  return (
    <>
      <linearGradient id="sm-brass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0b4"], [0.18, "#e0ad4c"], [0.36, "#8f5f1a"], [0.52, "#f2cf74"], [0.7, "#b07c28"], [0.86, "#6a430f"], [1, "#d9a94a"]]} />
      </linearGradient>
      <linearGradient id="sm-copper" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ffd9b0"], [0.2, "#d07a40"], [0.42, "#7a3414"], [0.6, "#eda06a"], [0.82, "#8a3e1a"], [1, "#c8743a"]]} />
      </linearGradient>
      <linearGradient id="sm-steel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f2f0e6"], [0.25, "#a7a294"], [0.5, "#5a564c"], [0.72, "#cfc9b8"], [1, "#6e6858"]]} />
      </linearGradient>
      <linearGradient id="sm-band" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a3a0e"], [0.22, "#e8bf62"], [0.34, "#fff3c4"], [0.5, "#c08d34"], [0.8, "#6a430f"], [1, "#a57428"]]} />
      </linearGradient>
      <linearGradient id="sm-plate" x1="0" y1="0" x2="0.9" y2="1">
        <Stops s={[[0, "#f5d98c"], [0.16, "#cf9c40"], [0.34, "#9a6a20"], [0.5, "#e8c46c"], [0.66, "#b98630"], [0.84, "#7c5214"], [1, "#c8963c"]]} />
      </linearGradient>
      <radialGradient id="sm-dial" cx="0.42" cy="0.36" r="0.75">
        <Stops s={[[0, "#fffaf0"], [0.6, "#f2e3c0"], [1, "#c9a974"]]} />
      </radialGradient>
      <filter id="sm-brush" x="0" y="0" width="1" height="1">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.7" numOctaves="2" />
        <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0  0 0 0 1.6 -0.7" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {Object.entries(GEARS).map(([n, arms]) => (
        <symbol key={n} id={`sm-g${n}`} viewBox="-54 -54 108 108" overflow="visible">
          <path d={gear(+n, arms)} fillRule="evenodd" stroke="#1f1003" strokeWidth="1.1" strokeLinejoin="round" />
          <circle r={+n * 1.74} fill="none" stroke="#1f1003" strokeWidth="0.7" opacity="0.55" />
          <circle r={+n * 1.68} fill="none" stroke="#fff6d4" strokeWidth="0.6" opacity="0.6" />
          <circle r={+n * 0.46} stroke="#1f1003" strokeWidth="1" />
          <circle r={+n * 0.2} fill="#1f1003" />
          {Array.from({ length: arms }, (_, i) => (
            <circle key={i} cx={f2(Math.cos((i / arms) * 6.283) * +n * 0.34)} cy={f2(Math.sin((i / arms) * 6.283) * +n * 0.34)} r={+n * 0.045} fill="#1f1003" />
          ))}
        </symbol>
      ))}
      <symbol id="sm-pipes" viewBox="0 0 220 307">
        <Pipe d="M96 -10 V2 Q96 12 108 12 H140 Q160 12 160 24" w={10} />
        <Pipe d="M-2 120 H2 Q9 120 9 130 V262" w={12} />
        <Pipe d="M203 58 V108 Q203 122 211 126 H226" w={11} />
        <Pipe d="M-6 226 Q26 226 26 244 V262" w={8} />
        <Flange x={124} y={12} w={16} />
        <Flange x={9} y={146} w={19} v />
        <Flange x={9} y={212} w={19} v />
        <Flange x={203} y={74} w={17} v />
        <Flange x={203} y={100} w={17} v />
        <Flange x={26} y={242} w={14} v />
      </symbol>
      <symbol id="sm-wheel" viewBox="-20 -20 40 40" overflow="visible">
        <g fill="none">
          <circle r="14.6" stroke="#2a0502" strokeWidth="6" />
          <circle r="14.6" stroke="#b3261a" strokeWidth="4.4" />
          <path d="M-12.6 -7.4 A14.6 14.6 0 0 1 7 -12.8" stroke="#ff9a80" strokeWidth="1.5" strokeLinecap="round" />
          {[0, 60, 120].map((a) => (
            <path key={a} d="M-13 0 H13" stroke="#2a0502" strokeWidth="4.2" transform={`rotate(${a})`} />
          ))}
          {[0, 60, 120].map((a) => (
            <path key={a} d="M-13 0 H13" stroke="#b3261a" strokeWidth="2.8" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="4.6" fill="url(#sm-brass)" stroke="#2a0502" strokeWidth="1" />
      </symbol>
      <symbol id="sm-gauge" viewBox="-34 -34 68 68" overflow="visible">
        <circle r="32" fill="#000" opacity="0.35" cx="2" cy="3" />
        <circle r="31" fill="url(#sm-brass)" stroke="#1f1003" strokeWidth="1.2" />
        <circle r="25.4" fill="url(#sm-dial)" stroke="#3a2208" strokeWidth="1.6" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={f2(Math.cos(i * 0.5236) * 28.2)} cy={f2(Math.sin(i * 0.5236) * 28.2)} r="1.2" fill="#fff0bd" stroke="#4a2c08" strokeWidth="0.5" />
        ))}
        <path d={`M${f2(Math.cos(rad(-40)) * 19)} ${f2(Math.sin(rad(-40)) * 19)} A19 19 0 0 1 ${f2(Math.cos(rad(30)) * 19)} ${f2(Math.sin(rad(30)) * 19)}`} fill="none" stroke="#c32a1a" strokeWidth="3.4" />
        {Array.from({ length: 25 }, (_, i) => {
          const a = rad(-210 + i * 10);
          const r0 = i % 4 ? 20.4 : 17.4;
          return <path key={i} d={`M${f2(Math.cos(a) * r0)} ${f2(Math.sin(a) * r0)} L${f2(Math.cos(a) * 23)} ${f2(Math.sin(a) * 23)}`} stroke="#2a1806" strokeWidth={i % 4 ? 0.6 : 1.2} />;
        })}
      </symbol>
      <symbol id="sm-needle" viewBox="-34 -34 68 68" overflow="visible">
        <path d="M-6 -1 L19 0 L-6 1 Z" fill="#1f1003" stroke="#1f1003" strokeWidth="0.8" />
        <circle r="3" fill="url(#sm-brass)" stroke="#1f1003" strokeWidth="0.8" />
      </symbol>
      <symbol id="sm-sign" viewBox="0 0 220 307">
        <path d={trace(PLATE)} fill="#000" opacity="0.4" transform="translate(0 -3)" />
        <path d={trace(PLATE)} fill="url(#sm-plate)" stroke="#2a1604" strokeWidth="1.4" />
        <path d={trace(PLATE)} fill="#000" filter="url(#sm-brush)" opacity="0.5" />
        <path d="M-4 251.4 L52.4 251.4 L62.4 245.4 H157.6 L167.6 251.4 H224" fill="none" stroke="#fff6cf" strokeWidth="1" />
        <path d="M18 260 H202 L207 265 V291 L202 296 H18 L13 291 V265 Z" fill="#2a1505" stroke="#fbe3a0" strokeWidth="0.9" />
        <path d="M18 260 H202 L207 265 V291 L202 296 H18 L13 291 V265 Z" fill="none" stroke="#1a0c02" strokeWidth="2.4" opacity="0.6" transform="translate(0 -0.8)" />
        {RIVETS.map(([x, y]) => (
          <g key={`${x}${y}`}>
            <circle cx={x} cy={y} r="1.9" fill="#4a2c08" />
            <circle cx={x - 0.3} cy={y - 0.4} r="1.4" fill="#f0cc78" />
          </g>
        ))}
      </symbol>
    </>
  );
}

const STEAM = [
  { x: 18, y: 142, a: 24, d: 0 }, { x: 18, y: 142, a: 24, d: 1.7 }, { x: 18, y: 142, a: 24, d: 3.4 },
  { x: 196, y: 88, a: -22, d: 0.9 }, { x: 196, y: 88, a: -22, d: 2.6 }, { x: 196, y: 88, a: -22, d: 4.3 },
];

export function Steampunk({ card }: P) {
  return (
    <div className="sk sk-sm">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sm-warm" />
      <Layer>
        <use href="#sm-pipes" />
      </Layer>
      {STEAM.map((s, i) => (
        <i key={i} className="sm-steam" style={{ left: `${f2(s.x / 2.2)}%`, top: `${f2(s.y / 3.07)}%`, "--a": `${s.a}deg`, "--d": `${-s.d}s` } as CSSProperties} />
      ))}
      {TRAIN.map((g, i) => (
        <div key={i} className="sm-gear" style={{ left: `${f2(g.c[0] / 2.2)}%`, top: `${f2(g.c[1] / 3.07)}%`, rotate: `${f2(g.o * (1 + (i < 3 ? 24 : 18) / g.n) + (g.o ? 180 / g.n + 180 : 0))}deg`, "--t": `${g.n * 1.6}s`, "--e": `${g.s * 360}deg` } as CSSProperties}>
          <svg viewBox="-54 -54 108 108" aria-hidden style={{ fill: `url(#${g.m})` }}>
            <use href={`#sm-g${g.n}`} x="-54" y="-54" width="108" height="108" />
          </svg>
        </div>
      ))}
      <div className="sm-valve">
        <svg viewBox="-20 -20 40 40" aria-hidden>
          <use href="#sm-wheel" x="-20" y="-20" width="40" height="40" />
        </svg>
      </div>
      <div className="sm-gauge">
        <svg viewBox="-34 -34 68 68" aria-hidden>
          <use href="#sm-gauge" x="-34" y="-34" width="68" height="68" />
        </svg>
        <svg className="sm-needle" viewBox="-34 -34 68 68" aria-hidden>
          <use href="#sm-needle" x="-34" y="-34" width="68" height="68" />
        </svg>
        <b title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.2, 3.8, 0.76) }}>
          {rankTxt(card.rank)}
        </b>
      </div>
      <Layer>
        <use href="#sm-sign" />
      </Layer>
      <div className="sm-name fr-line" style={{ fontSize: fit(card.name, 2, 13.5, 1.2) }}>
        {card.name}
      </div>
      <div className="sm-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
