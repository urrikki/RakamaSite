import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./grattage-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ticket a gratter » (id azulejo), version du 2026-12-13.
// Remplace l'Ambre (resine.tsx, 1/1 ; la meilleure, 2/3, etait un procede
// d'image).
// La phrase : la carte est un ticket a gratter ; le perso est sous la
// pellicule argentee, qu'on vient de gratter a la piece.
// Construction A : un vrai objet et ses codes. Bandeau du haut imprime,
// brillant, avec le nom du jeu (le nom du perso) en gros logo et le prix ;
// au milieu la zone a gratter, argentee, imprimee de pieces et de
// « GRATTEZ ICI », grattee en zigzag au centre avec des miettes de latex ;
// en bas les regles, le tirage du jour, la serie (l'anime), le numero du
// ticket (le rang) et son code-barres.
// Animation : a l'apparition la piece gratte, la pellicule part ; un reflet
// passe sur l'argent. A la souris, on gratte : la piece suit la main.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Zone grattee : zigzags de piece, bord dechiquete ; blanc = gratte */
const HOLE = (() => {
  const r = rng(77);
  let d = "";
  const X0 = [12, 40, 0, 24, -6, 34, 4, 40, -4, 18, 46];
  const X1 = [174, 214, 210, 186, 222, 198, 220, 174, 210, 190, 158];
  for (let i = 0; i < 11; i++) {
    const y = 64 + i * 19 + (r() - 0.5) * 6;
    d += `M${f2(X0[i] + (r() - 0.5) * 6)} ${f2(y)} L${f2(X1[i] + (r() - 0.5) * 6)} ${f2(y + 8 + r() * 8)} `;
  }
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='440' height='614'><filter id='d' x='-10%' y='-10%' width='120%' height='120%'><feTurbulence type='fractalNoise' baseFrequency='0.09' numOctaves='3' seed='4'/><feDisplacementMap in='SourceGraphic' scale='7' xChannelSelector='R' yChannelSelector='G'/></filter><path d='${d}' fill='none' stroke='#000' stroke-width='29' stroke-linecap='round' stroke-linejoin='round' filter='url(#d)'/></svg>`,
  );
})();
/** Impression de la pellicule : pieces et etoiles en gris clair */
const PRINT = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g fill='none' stroke='#8d939c' stroke-width='1'><circle cx='11' cy='11' r='6'/><circle cx='11' cy='11' r='3.6'/><path d='M33 26 l2.4 5 5.4 0.6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -0.6 Z'/></g><text x='33' y='14' font-family='Arial' font-weight='900' font-size='9' fill='#8d939c' text-anchor='middle'>€</text><text x='11' y='37' font-family='Arial' font-weight='900' font-size='9' fill='#8d939c' text-anchor='middle'>€</text></svg>`,
);
/** Miettes de latex au bord de la zone grattee */
const CRUMBS = (() => {
  const r = rng(9);
  return Array.from({ length: 34 }, () => {
    const a = r() * Math.PI * 2;
    const [x, y] = [110 + Math.cos(a) * (60 + r() * 50), 160 + Math.sin(a) * (92 + r() * 10)];
    return { x, y, s: 0.6 + r() * 1.3, a: r() * 180 };
  });
})();
/** Code-barres du ticket, tire du rang */
const bars = (seed: number) => {
  const r = rng(seed);
  let x = 0;
  let d = "";
  while (x < 60) {
    const w = 0.5 + Math.floor(r() * 3) * 0.6;
    d += `M${f2(x)} 0 h${f2(w)} v10 h${f2(-w)} Z `;
    x += w + 0.6 + r() * 1.2;
  }
  return d;
};

export function GrattageDefs(): ReactElement {
  return (
    <>
      <linearGradient id="tkg-band" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ff5a2e"], [0.5, "#e0221e"], [1, "#a8101a"]]} />
      </linearGradient>
      <radialGradient id="tkg-rays" cx="0.5" cy="1" r="1">
        <Stops s={[[0, "rgba(255,220,120,0.5)"], [1, "rgba(255,220,120,0)"]]} />
      </radialGradient>
      <linearGradient id="tkg-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff3b0"], [0.3, "#ffd040"], [0.55, "#c8901a"], [0.8, "#ffe27a"], [1, "#b07810"]]} />
      </linearGradient>
    </>
  );
}

/** Rayons du bandeau : eventail depuis le bas du logo */
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = Math.PI + (i / 18) * Math.PI;
  const b = a + Math.PI / 36;
  return `M110 60 L${f2(110 + Math.cos(a) * 160)} ${f2(60 + Math.sin(a) * 160)} L${f2(110 + Math.cos(b) * 160)} ${f2(60 + Math.sin(b) * 160)} Z`;
}).join(" ");

export function Grattage({ card, day, seed }: P) {
  const serial = `${String(day).padStart(2, "0")}-${String((seed % 900000) + 100000)}`;
  return (
    <div className="sk sk-tkg" style={{ "--tkg-hole": HOLE, "--tkg-print": PRINT } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="tkg-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* La pellicule argentee, grattee au milieu */}
      <div className="tkg-film">
        <i className="tkg-glint" />
        <span className="tkg-here tkg-here-a">GRATTEZ ICI</span>
        <span className="tkg-here tkg-here-b">GRATTEZ ICI</span>
      </div>
      <i className="tkg-film tkg-cover" />
      <Layer className="tkg-crumbs">
        {CRUMBS.map((c, i) => (
          <rect key={i} x={f2(c.x)} y={f2(c.y)} width={f2(c.s)} height={f2(c.s * 0.7)} transform={`rotate(${f2(c.a)} ${f2(c.x)} ${f2(c.y)})`} />
        ))}
      </Layer>

      {/* Le bandeau imprime du haut */}
      <div className="tkg-top">
        <svg viewBox="0 0 220 60" preserveAspectRatio="none" aria-hidden>
          <rect width="220" height="60" fill="url(#tkg-band)" />
          <path d={RAYS} fill="url(#tkg-rays)" />
          <path d="M0 57 H220" stroke="url(#tkg-gold)" strokeWidth="2.4" />
          <path d="M0 53.6 H220" stroke="#ffe27a" strokeWidth="0.5" opacity="0.7" />
        </svg>
        <div className="tkg-kicker">le jeu de grattage Rakama</div>
        <div className="tkg-logo fr-line" style={{ fontSize: fit(card.name, 1.75, 9, 1) }}>
          {card.name}
        </div>
        <div className="tkg-price">
          <b>2</b>€
        </div>
      </div>

      {/* Le bas du ticket */}
      <div className="tkg-foot">
        <div className="tkg-rule">3 symboles identiques = gagné ! · tirage du jour {day}</div>
        <div className="tkg-meta">
          <span className="tkg-serie fr-line">Série {card.anime || "—"}</span>
          <span className="tkg-num">N° {rankTxt(card.rank)}</span>
        </div>
        <div className="tkg-code">
          <svg viewBox="0 0 60 10" preserveAspectRatio="none" aria-hidden>
            <path d={bars(seed)} fill="#141414" />
          </svg>
          <span>{serial}</span>
        </div>
      </div>
    </div>
  );
}
