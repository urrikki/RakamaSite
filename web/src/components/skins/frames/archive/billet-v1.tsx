import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./billet-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Billet de banque » (id billet), version du 2026-12-12.
// Remplace le Carnaval de Venise (archive dans frames/archive/).
// Le perso est le portrait d'un billet de la Banque de Rakama, grave en
// taille-douce : un filtre decoupe l'image en tailles, des lignes d'encre
// dont l'epaisseur suit l'ombre et qui se courbent avec le modele. Dessous,
// le papier porte de vraies guilloches calculees (rosaces et bandes
// d'ondes en degrade irise) et une teinte pale de l'image. La valeur du
// billet est le rang. Securites : bande holographique et encre changeante
// qui suivent la souris, fibres et guilloches fluorescentes.
// Animation : a l'apparition le billet s'imprime en trois passes (fond,
// taille-douce de haut en bas, valeur) ; ensuite, toutes les 10 s, une
// lampe UV le controle de haut en bas et revele la fluorescence.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Rosace guillochee : n courbes r(a) dephasees */
function rosette(cx: number, cy: number, r0: number, amp: number, lobes: number, n: number): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const ph = (k / n) * Math.PI * 2;
    for (let i = 0; i <= 150; i++) {
      const a = (i / 150) * Math.PI * 2;
      const r = r0 + amp * Math.sin(lobes * a + ph) + amp * 0.35 * Math.sin(lobes * 2 * a - ph);
      d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }
  }
  return d;
}
const ROSE = rosette(62, 250, 52, 13, 9, 9) + rosette(62, 250, 24, 8, 7, 7);
const ROSE2 = rosette(176, 62, 46, 12, 8, 8);
/** Bandes d'ondes croisees sur tout le papier */
const WAVES = (() => {
  let d = "";
  for (let k = 0; k < 44; k++) {
    const y = k * 7.4 - 6;
    for (let i = 0; i <= 22; i++) {
      const x = i * 10;
      d += `${i ? "L" : "M"}${x} ${(y + 5 * Math.sin(i * 0.62 + k * 0.23) + 2.4 * Math.sin(i * 1.4 - k * 0.5)).toFixed(1)}`;
    }
  }
  return d;
})();
const PAPER = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='880' height='1228'><defs><linearGradient id='p' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#dff0e6'/><stop offset='0.45' stop-color='#f4ecd8'/><stop offset='0.75' stop-color='#f6dfd9'/><stop offset='1' stop-color='#dfe3f2'/></linearGradient><linearGradient id='w' x1='0' y1='0' x2='1' y2='0.6'><stop offset='0' stop-color='#1f9c86'/><stop offset='0.5' stop-color='#c98a2c'/><stop offset='1' stop-color='#c24a7e'/></linearGradient><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.5' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.4 0 0 0 0 0.3 0 0 0 0.5 -0.17'/></filter></defs><rect width='220' height='307' fill='url(#p)'/><g fill='none' stroke='url(#w)'><path d='${WAVES}' stroke-width='0.5' opacity='0.4'/><path d='${ROSE}' stroke-width='0.45' opacity='0.8'/><path d='${ROSE2}' stroke-width='0.45' opacity='0.7'/></g><rect width='220' height='307' filter='url(#g)' opacity='0.5'/></svg>`,
);
/** Ce que revele la lampe UV : guilloches, fibres et filigrane fluorescents */
const FLUO = (() => {
  const r = rng(404);
  const C = ["#ff4d6a", "#5ad1ff", "#f6ff5a", "#6dff9a"];
  const fibers = Array.from({ length: 46 }, (_, i) => {
    const x = r() * 220;
    const y = r() * 307;
    const a = r() * Math.PI * 2;
    const l = 4 + r() * 6;
    return `<path d='M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * l + r() * 4).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)} ${(Math.cos(a + 0.9) * l * 1.6).toFixed(1)} ${(Math.sin(a + 0.9) * l * 1.6).toFixed(1)}' stroke='${C[i % 4]}' stroke-width='1'/>`;
  }).join("");
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='880' height='1228'><g fill='none' stroke-linecap='round'><path d='${ROSE}' stroke='#d8ff4a' stroke-width='0.55'/><path d='${ROSE2}' stroke='#ff6a3c' stroke-width='0.6'/><path d='${WAVES}' stroke='#3f7dff' stroke-width='0.35' opacity='0.6'/>${fibers}</g></svg>`,
  );
})();

/** Tailles : tuile de lignes ondulees a profil triangulaire (noir au centre de la ligne) */
let lines: string | null = null;
function lineTile(): string {
  if (lines) return lines;
  const N = 128;
  const period = 16;
  const d = new ImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const v = (((y + 5 * Math.sin((x / N) * Math.PI * 2)) % period) + period) % period;
      const c = 255 * Math.abs((v / period) * 2 - 1);
      const i = (y * N + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = c;
      d.data[i + 3] = 255;
    }
  const c = document.createElement("canvas");
  c.width = c.height = N;
  c.getContext("2d")?.putImageData(d, 0, 0);
  lines = c.toDataURL();
  return lines;
}

/** Taille-douce ; s : cote de la tuile en px (8 lignes par tuile) */
function Intaglio({ id, s }: { id: string; s: number }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l0" />
      <feComponentTransfer in="l0" result="l">
        {/* Ombres remontees : meme dans le noir, un filet de papier separe les tailles */}
        <feFuncR type="table" tableValues="0.23 0.36 0.52 0.68 0.8 0.96" />
        <feFuncG type="table" tableValues="0.23 0.36 0.52 0.68 0.8 0.96" />
        <feFuncB type="table" tableValues="0.23 0.36 0.52 0.68 0.8 0.96" />
      </feComponentTransfer>
      <feGaussianBlur in="l" stdDeviation={s * 0.16} result="soft" />
      <feImage href={lineTile()} x="0" y="0" width={s} height={s} preserveAspectRatio="none" result="t" />
      <feTile in="t" result="tt" />
      {/* Les tailles se courbent avec le relief */}
      <feDisplacementMap in="tt" in2="soft" scale={s * 0.9} xChannelSelector="A" yChannelSelector="R" result="p" />
      <feComposite in="l" in2="p" operator="arithmetic" k2="1" k3="0.72" k4="-0.34" result="v" />
      <feColorMatrix in="v" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.19  0 0 0 0 0.27  -4.2 0 0 0 2.5" />
    </filter>
  );
}

export function BilletDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-bb{--bb-paper:${PAPER};--bb-fluo:${FLUO}}`}</style>
      <Intaglio id="bb-cut" s={26} />
      <Intaglio id="bb-cut-s" s={20} />
    </>
  );
}

export function Billet({ card, seed }: P) {
  const serial = `RK ${String(seed % 10000).padStart(4, "0")} ${String((seed >>> 9) % 100000).padStart(5, "0")}`;
  const img = <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="sk sk-bb">
      <Win x={0} y={0} w={220} h={307} className="bb-tint">
        {img}
      </Win>
      <div className="bb-press">
        <Win x={0} y={0} w={220} h={307} className="bb-cut">
          {img}
          <i className="bb-blank" />
        </Win>
      </div>
      <i className="bb-holo" />
      <i className="bb-patch" />
      <div className="bb-value">{rankTxt(card.rank)}</div>
      <div className="bb-serial" aria-hidden>
        {serial}
      </div>
      <div className="bb-text">
        <div className="bb-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
          {card.name}
        </div>
        <div className="bb-micro" aria-hidden>
          {"BANQUE DE RAKAMA ".repeat(9)}
        </div>
        <div className="bb-anime fr-line">{card.anime || "—"}</div>
      </div>
      <i className="bb-lamp" />
      <div className="bb-uv" aria-hidden>
        <i className="bb-fluo" />
      </div>
    </div>
  );
}
