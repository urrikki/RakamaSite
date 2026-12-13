import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { HEART, SPARKLE } from "../../rarity/kit";
import { Stops, Win, fit, rankTxt, rng } from "./kit";
import "./chatnuage.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Mignon » (id origami), version du 2026-12-12, repeinte le
// 2026-12-13 : 5 chez Urrikki, 3 chez Sigeir (« ca va que pour les femmes »).
// Meme carte, mais moins rose : bleu ciel, creme et jaune beurre, joues et
// interieur des oreilles peche. Les couleurs roses citees plus bas sont
// devenues ces bleus.
// Reprend ce qui plaisait dans l'ancien biscuit (rarity/mignon.tsx, encore
// utilise par le style des UR / MYTH) : pastel, dentelle, oreilles de chat,
// nuage du nom, coeurs. Mais l'image passe en plein bord, baignee d'une
// lumiere rose et lilas, et le nuage devient un chat-nuage couche au pied
// de la carte : il porte le nom sur le ventre, et sa queue tient un ballon
// coeur avec le rang. Un fin feston de dentelle borde la carte.
// Animation : a l'apparition le chat sort la tete d'un bond. Ensuite il
// cligne, une oreille fremit, la queue balance, des coeurs montent. Ses yeux
// suivent la souris ; si on le caresse, il ferme les yeux de plaisir et des
// coeurs jaillissent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const INK = "#2f4f86";
const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Dentelle : festons tout autour, oeillets et piqures */
const LACE = (() => {
  const n = 14;
  const m = 20;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([(i * 220) / n, 0], [(i * 220) / n, 307]);
  for (let i = 1; i < m; i++) pts.push([0, (i * 307) / m], [220, (i * 307) / m]);
  const c = (r: number, a: string) => pts.map(([x, y]) => `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${r}' ${a}/>`).join("");
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='660' height='921'>${c(9.6, "fill='#8fb8e9' opacity='0.55'")}${c(8.8, "fill='#f7fbff'")}${c(6.2, "fill='none' stroke='#a9c9f3' stroke-width='0.8' stroke-dasharray='1.3 1.5'")}${c(2.6, "fill='#b9d5f7'")}</svg>`,
  );
})();

/** Corps du chat : dome de la tete, joues en nuage, ventre qui sort de la carte */
const BODY = "M-8 320 V288 C-8 274 4 266 17 268 C17 254 28 246 41 247 C50 236 78 230.5 110 230.5 C142 230.5 170 236 179 247 C192 246 203 254 203 268 C216 266 228 274 228 288 V320 Z";
const EAR = "M46 250 C43 232 46 216 52 210 C54 208 57 208 59 209.5 C70 216 82 227 88 238 Z";
const EAR_IN = "M54 240 C52 229 53 221 56 217 C64 222 72 229 77 236 Z";
const TAIL = "M203 292 C214 268 214 244 204 228 C199 219 197 213 199 206";
/** Ballon coeur, centre (192, 188) */
const BALLOON = "M192 207 C166 190 163 166 178 163.5 C185 162.4 190 166.5 192 171 C194 166.5 199 162.4 206 163.5 C221 166 218 190 192 207 Z";

const FLOAT = (() => {
  const r = rng(22);
  return Array.from({ length: 12 }, (_, i) => {
    const left = i % 2 === 0;
    return { x: left ? 3 + r() * 13 : 84 + r() * 12, s: 0.8 + r() * 1.3, d: 7 + r() * 5, w: -r() * 12, star: i % 4 === 3, c: ["#7fb0ff", "#ffd36e", "#a8d8ff", "#fff3b8"][i % 4] };
  });
})();
/** Coeurs de la caresse : depart sur la tete du chat */
const PURR = [
  [-34, -30, 1.5],
  [-14, -44, 2],
  [8, -50, 1.7],
  [28, -38, 2.1],
  [44, -24, 1.4],
];

export function ChatNuageDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-cn{--cn-lace:${LACE}}`}</style>
      <linearGradient id="cn-fur" x1="0" y1="205" x2="0" y2="312" gradientUnits="userSpaceOnUse">
        <Stops s={[[0, "#ffffff"], [0.45, "#fbfdff"], [0.75, "#e9f2ff"], [1, "#cfe0f6"]]} />
      </linearGradient>
      <radialGradient id="cn-balloon" cx="0.34" cy="0.26" r="0.9">
        <Stops s={[[0, "#d6ebff"], [0.35, "#7fb4ff"], [0.8, "#3f7fe0"], [1, "#23549e"]]} />
      </radialGradient>
      {/* Corps, derriere le visage */}
      <symbol id="cn-body" viewBox="0 0 220 307" overflow="visible">
        <path d={BODY} fill="url(#cn-fur)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <g fill="none" stroke="#b4cdf0" strokeWidth="1.4" strokeLinecap="round">
          <path d="M17 268 C22 267 26 269 29 272 M203 268 C198 267 194 269 191 272" />
          <path d="M100 235 l2.4 5 M110 233.6 v5.6 M120 235 l-2.4 5" />
        </g>
        {/* Joues */}
        <g fill="#ffc2a8" opacity="0.6">
          <ellipse cx="74" cy="254.5" rx="7.4" ry="4" />
          <ellipse cx="146" cy="254.5" rx="7.4" ry="4" />
        </g>
        {/* Moustaches */}
        <path d="M62 250 L48 247.5 M62 255 L48 256 M158 250 L172 247.5 M158 255 L172 256" stroke={INK} strokeWidth="1" strokeLinecap="round" opacity="0.55" />
        {/* Truffe et bouche en omega */}
        <path d="M107.6 250 h4.8 l-2.4 2.6 Z" fill="#f08a6a" stroke="#f08a6a" strokeWidth="1" strokeLinejoin="round" />
        <path d="M103.6 254 C104.4 257.6 109 257.6 110 253.6 C111 257.6 115.6 257.6 116.4 254" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      </symbol>
      <symbol id="cn-eye" viewBox="-6 -7 12 14" overflow="visible">
        <ellipse rx="4" ry="5.2" fill="#1f2a44" />
        <ellipse cy="2.4" rx="2.6" ry="2" fill="#5a7fb8" />
        <circle cx="-1.3" cy="-2" r="1.6" fill="#fff" />
        <circle cx="1.6" cy="1.4" r="0.8" fill="#fff" />
      </symbol>
      <symbol id="cn-tail" viewBox="0 0 220 307" overflow="visible">
        <path d={TAIL} fill="none" stroke={INK} strokeWidth="14.2" strokeLinecap="round" />
        <path d={TAIL} fill="none" stroke="#f8fbff" strokeWidth="11" strokeLinecap="round" />
        <path d="M208 262 C208 250 206 240 201 230" fill="none" stroke="#cfe0f6" strokeWidth="2" strokeLinecap="round" />
        <path d={BALLOON} fill="url(#cn-balloon)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M172.5 176 C172 170.5 175.5 168 179.5 168" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      </symbol>
    </>
  );
}

export function ChatNuage({ card }: P) {
  return (
    <div className="sk sk-cn">
      <Win x={0} y={0} w={220} h={307} className="cn-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="cn-light" />
      <i className="cn-lace" />
      {FLOAT.map((f, i) => (
        <svg key={i} className="cn-float" viewBox="-6 -6 12 12" aria-hidden style={{ left: `${f.x}%`, width: `${f.s}em`, height: `${f.s}em`, animationDuration: `${f.d}s`, animationDelay: `${f.w}s` }}>
          <path d={f.star ? SPARKLE : HEART} fill={f.c} stroke="#fff" strokeWidth="0.9" strokeLinejoin="round" />
        </svg>
      ))}
      <div className="cn-cat">
        <div className="cn-tail">
          <svg viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
            <use href="#cn-tail" />
          </svg>
          <span className="cn-rank">{rankTxt(card.rank)}</span>
        </div>
        <svg className="cn-head" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          {[false, true].map((flip) => (
            <g key={String(flip)} transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
              <g className={`cn-ear ${flip ? "r" : "l"}`}>
                <path d={EAR} fill="url(#cn-fur)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
                <path d={EAR_IN} fill="#ffc2a8" stroke="#ffc2a8" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            </g>
          ))}
          <g className="cn-touch">
            <use href="#cn-body" />
            <g className="cn-open">
              <use href="#cn-eye" x="84" y="238" width="12" height="14" />
              <use href="#cn-eye" x="124" y="238" width="12" height="14" />
            </g>
            <path className="cn-happy" d="M84.6 248 Q90 240.6 95.4 248 M124.6 248 Q130 240.6 135.4 248" fill="none" stroke="#1f2a44" strokeWidth="2" strokeLinecap="round" />
            {PURR.map(([x, y, s], i) => (
              <g key={i} transform={`translate(110 238) scale(${s})`}>
                <path className="cn-purr" d={HEART} fill={i % 2 ? "#5f9bff" : "#ffc2a8"} stroke="#fff" strokeWidth="0.7" style={{ "--x": `${x / s}px`, "--y": `${y / s}px`, animationDelay: `${i * 0.13}s` } as CSSProperties} />
              </g>
            ))}
          </g>
        </svg>
        <div className="cn-text">
          <div className="cn-name fr-line" style={{ fontSize: fit(card.name, 2, 14, 1.15) }}>
            {card.name}
          </div>
          <div className="cn-anime fr-line">{card.anime || "—"}</div>
        </div>
      </div>
    </div>
  );
}
