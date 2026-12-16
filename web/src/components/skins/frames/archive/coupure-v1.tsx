import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./coupure-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Billet de banque » (id billet), version du 2026-12-13.
// Remplace la Banque (banque.tsx, 1/1). Part de la meilleure (2/3, le 12 au
// matin), qui changeait tout le portrait en tailles d'encre : on ne voyait
// plus le perso. Ici le perso est le portrait du billet, EN COULEUR.
// La phrase : un billet vertical de la Banque de Rakama a son effigie.
// Construction A : un vrai billet et ses codes. Papier guilloche en haut et
// en bas, ou le portrait se fond ; fines tailles d'encre posees sur l'image
// (plus legeres sur le visage) ; rosaces guillochees ; fil de securite a
// fenetres ; pastille holographique ; la valeur du billet est le rang, a
// l'encre qui change de couleur ; numeros de serie rouges ; le nom grave en
// capitales, en relief a sec.
// Animation : a l'apparition la valeur est frappee. Ensuite, toutes les
// 10 s, une lampe UV passe de haut en bas et revele fibres et guilloches
// fluorescentes. A la souris, la lampe UV suit la main, l'encre de la valeur
// et l'hologramme changent de couleur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const svgDoc = (body: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='880' height='1228'>${body}</svg>`;

/** Rosace guillochee : n courbes r(a) dephasees */
function rosette(cx: number, cy: number, r0: number, amp: number, lobes: number, n: number): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const ph = (k / n) * Math.PI * 2;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r = r0 + amp * Math.sin(lobes * a + ph) + amp * 0.35 * Math.sin(lobes * 2 * a - ph);
      d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }
  }
  return d;
}
/** Rosace de la valeur (haut droite) et rosace de l'hologramme (bas gauche) */
const ROSE_V = rosette(180, 28, 30, 8, 8, 8) + rosette(180, 28, 15, 5, 6, 6);
const ROSE_H = rosette(30, 236, 24, 6, 9, 8);
/** Ondes croisees : n lignes ondulees sur toute la carte */
function waves(n: number, step: number, amp: number): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const y = k * step - 4;
    for (let i = 0; i <= 22; i++) {
      d += `${i ? "L" : "M"}${i * 10} ${(y + amp * Math.sin(i * 0.62 + k * 0.23) + amp * 0.5 * Math.sin(i * 1.4 - k * 0.5)).toFixed(1)}`;
    }
  }
  return d;
}
const WAVES = waves(44, 7.4, 5);
/** Papier du billet : teinte pale, ondes guillochees, grain */
const PAPER = dataSvg(
  svgDoc(
    `<defs><linearGradient id='p' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#e4eee6'/><stop offset='0.5' stop-color='#f1eedf'/><stop offset='1' stop-color='#e2ece9'/></linearGradient><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.5' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.36 0 0 0 0 0.32 0 0 0 0.5 -0.17'/></filter></defs><rect width='220' height='307' fill='url(#p)'/><path d='${WAVES}' fill='none' stroke='#2c7f74' stroke-width='0.45' opacity='0.45'/><rect width='220' height='307' filter='url(#g)' opacity='0.45'/>`,
  ),
);
/** Tailles d'encre posees sur le portrait */
const LINES = dataSvg(svgDoc(`<path d='${waves(82, 3.85, 2.6)}' fill='none' stroke='#0e3a3a' stroke-width='0.42'/>`));
/** Ce que revele la lampe UV : guilloches et fibres fluorescentes */
const FLUO = (() => {
  const r = rng(404);
  const C = ["#ff5a7a", "#5ad1ff", "#f6ff5a"];
  const fibers = Array.from({ length: 60 }, (_, i) => {
    const x = r() * 220;
    const y = r() * 307;
    const a = r() * Math.PI * 2;
    const l = 4 + r() * 6;
    return `<path d='M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * l + r() * 4).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)} ${(Math.cos(a + 0.9) * l * 1.6).toFixed(1)} ${(Math.sin(a + 0.9) * l * 1.6).toFixed(1)}' stroke='${C[i % 3]}' stroke-width='0.9'/>`;
  }).join("");
  return dataSvg(
    svgDoc(
      `<g fill='none' stroke-linecap='round'><path d='${WAVES}' stroke='#6a8cff' stroke-width='0.4' opacity='0.7'/><path d='${ROSE_V}' stroke='#d8ff4a' stroke-width='0.6'/><path d='${ROSE_H}' stroke='#ff8a3c' stroke-width='0.6'/>${fibers}</g><text x='110' y='170' font-family='serif' font-weight='900' font-size='64' fill='none' stroke='#d8ff4a' stroke-width='0.7' text-anchor='middle' opacity='0.8'>RK</text>`,
    ),
  );
})();

export function CoupureDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-bq{--bq-paper:${PAPER};--bq-lines:${LINES};--bq-fluo:${FLUO}}`}</style>
      <path id="bq-rose-v" d={ROSE_V} />
      <path id="bq-rose-h" d={ROSE_H} />
    </>
  );
}

export function Coupure({ card, day, seed }: P) {
  const serial = `RK ${String(seed % 10000).padStart(4, "0")} ${String((seed >>> 9) % 100000).padStart(5, "0")}`;
  const value = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-bq">
      <Win x={0} y={0} w={220} h={307} className="bq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bq-lines" />
      <i className="bq-grade" />
      <i className="bq-paper" />
      <svg className="bq-art" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <use href="#bq-rose-v" fill="none" stroke="#1d6b66" strokeWidth="0.45" opacity="0.85" />
        <use href="#bq-rose-h" fill="none" stroke="#1d6b66" strokeWidth="0.45" opacity="0.85" />
        {/* Double filet du bord du billet */}
        <rect x="3" y="3" width="214" height="301" rx="3" fill="none" stroke="#1d6b66" strokeWidth="0.6" />
        <rect x="5" y="5" width="210" height="297" rx="2" fill="none" stroke="#1d6b66" strokeWidth="0.3" opacity="0.7" />
      </svg>
      <i className="bq-thread" />
      <div className="bq-holo">
        <span>R</span>
      </div>

      <div className="bq-top">
        <div className="bq-bank">Banque de Rakama</div>
        <div className="bq-serial">{serial}</div>
        <div className="bq-day">billet du jour {day}</div>
        <div className="bq-value" style={{ fontSize: fit(value, 2.6, 4, 1.5) }}>
          {value.replace("+", "")}
          {value.endsWith("+") && <small>+</small>}
        </div>
      </div>

      <div className="bq-foot">
        <div className="bq-micro" aria-hidden>
          {"BANQUE DE RAKAMA · ".repeat(8)}
        </div>
        <div className="bq-name fr-line" style={{ fontSize: fit(card.name, 1.9, 11, 1.05) }}>
          {card.name}
        </div>
        <div className="bq-anime fr-line">{card.anime || "—"}</div>
        <div className="bq-serial bq-serial-b">{serial}</div>
      </div>

      <i className="bq-uv" />
    </div>
  );
}
