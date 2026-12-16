import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Stops, Win, fit, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./perles-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Rideau de perles » (id annees-folles), version du 2026-12-13.
// Remplace le Paon (paon.tsx, 1/3). La meilleure (Verre de Lalique, 3/2)
// etait un procede d'image : on repart d'une idee.
// La phrase : le perso est derriere le rideau de perles d'un cabaret des
// annees 20, ouvert et retenu par deux embrasses d'or.
// Construction B : une lumiere et un motif fin. Lumiere chaude de cabaret,
// le reste dans la penombre ; les fils de perles d'or et de nacre partent
// de la tringle Art deco, s'enroulent vers les embrasses et retombent sur
// les cotes, le visage reste libre. Le nom en lettres dorees des annees 20.
// Animation : les fils se balancent doucement, une perle accroche la
// lumiere de temps en temps. A la souris, le rideau s'ecarte encore.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Un fil de perles : de la tringle a l'embrasse (tx, ty), puis il retombe */
function strand(x0: number, tx: number, ty: number, k: number): string {
  let d = "";
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = tx + (x0 - tx) * (1 - t) ** 2.1;
    d += `${i ? "L" : "M"}${f2(x)} ${f2(4 + (ty - 4) * t)}`;
  }
  // Sous l'embrasse, le fil s'ouvre en eventail et pend un peu plus loin
  const xb = tx + (x0 - tx) * 0.2 + k;
  d += ` Q${f2(tx + (xb - tx) * 0.3)} ${f2(ty + 70)} ${f2(xb)} ${f2(312)}`;
  return d;
}
/** Une moitie du rideau : n fils de x0 a x1, attaches en (tx, ty) */
function curtain(x0: number, x1: number, n: number, tx: number, ty: number): string {
  return Array.from({ length: n }, (_, i) => strand(x0 + ((x1 - x0) * i) / (n - 1), tx, ty, (i % 3) - 1)).join(" ");
}
const LEFT = curtain(-6, 96, 11, 24, 156);
const RIGHT = curtain(226, 124, 11, 196, 156);
/** Tringle Art deco : eventails en demi-soleil */
const FANS = Array.from({ length: 9 }, (_, i) => {
  const cx = 12 + i * 24.5;
  const rays = Array.from({ length: 7 }, (_, k) => {
    const a = Math.PI + ((k + 0.5) / 7) * Math.PI;
    return `M${f2(cx)} 11 L${f2(cx + Math.cos(a) * 9)} ${f2(11 + Math.sin(a) * 9)}`;
  }).join(" ");
  return `M${f2(cx - 10)} 11 A10 10 0 0 1 ${f2(cx + 10)} 11 ${rays}`;
}).join(" ");

export function PerlesDefs(): ReactElement {
  return (
    <>
      <path id="rp-left" d={LEFT} />
      <path id="rp-right" d={RIGHT} />
      <linearGradient id="rp-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff1b8"], [0.3, "#e9bf5a"], [0.6, "#a86f1c"], [1, "#f3d27a"]]} />
      </linearGradient>
    </>
  );
}

/** Un cote du rideau : fil, perles d'or, nacre, reflets */
function Side({ href, cls }: { href: string; cls: string }) {
  return (
    <g className={`rp-side ${cls}`}>
      <use href={href} className="rp-thread" />
      <use href={href} className="rp-bead" />
      <use href={href} className="rp-pearl" />
      <use href={href} className="rp-shine" />
    </g>
  );
}

export function Perles({ card, day }: P) {
  return (
    <div className="sk sk-rp">
      <Win x={0} y={0} w={220} h={307} className="rp-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="rp-light" />
      <svg className="rp-art" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <Side href="#rp-left" cls="l" />
        <Side href="#rp-right" cls="r" />
        {/* Embrasses : cordon d'or et gland */}
        {[24, 196].map((x) => (
          <g key={x} className="rp-tie" transform={`translate(${x} 156)`}>
            <ellipse rx="9" ry="3.2" fill="none" stroke="url(#rp-gold)" strokeWidth="2.2" />
            <path d="M0 2 L-2.4 6 H2.4 Z" fill="url(#rp-gold)" />
            <path d="M-2.6 6 L-3.6 18 M-1.3 6 L-1.8 19 M0 6 V19.5 M1.3 6 L1.8 19 M2.6 6 L3.6 18" stroke="#d9a441" strokeWidth="0.7" />
          </g>
        ))}
        {/* Tringle */}
        <rect x="-2" y="9.4" width="224" height="3.4" fill="url(#rp-gold)" />
        <path d={FANS} fill="none" stroke="url(#rp-gold)" strokeWidth="0.7" />
      </svg>

      <div className="rp-text">
        <div className="rp-rule" aria-hidden>
          <i />
          <b />
          <i />
        </div>
        <div className="rp-name fr-line" style={{ fontSize: fit(card.name, 2.05, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="rp-anime fr-line">{card.anime || "—"}</div>
        <div className="rp-meta">
          soir {day} · {rankTxt(card.rank)}
        </div>
      </div>
    </div>
  );
}
