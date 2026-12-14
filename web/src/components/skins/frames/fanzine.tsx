import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Win, rankTxt, rng } from "./kit";
import "./fanzine.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fanzine punk » (id cassette), version du 2026-12-13.
// Reprise de la version du 2026-12-11 (notee 4/2), la mieux notee ; celle du
// soir (punk.tsx, 1/1) est archivee. Consignes d'Urrikki : plus de gros trait
// blanc (la lumiere de la photocopieuse qui balayait la carte), et l'image
// moins abimee : la photocopie garde quatre niveaux de gris au lieu de deux.
// Une page de fanzine punk faite a la photocopieuse : le perso passe en
// noir et blanc de photocopie (seuil avec grain de toner, filtre SVG),
// imprime en noir sur un papier jaune fluo, avec les traces de la
// machine (bord sale, trainee de toner, pli). Le nom est colle en
// lettres de lettre anonyme, chacune decoupee dans un magazine different,
// sur une bande de papier rose dechire ; l'anime est tape a la machine
// sur une etiquette blanche ; le rang ecrit au marqueur sur un bout de
// papier scotche en haut a gauche.
// 2026-12-14, notes 3/3 : Sigeir n'aime pas le fond jaune, Urrikki a l'oeil
// attire par la coupure de journal en haut a droite. Le papier devient blanc
// casse de photocopieuse, la coupure est retiree ; le numero du fanzine (le
// jour) passe sur le papier du rang.
// Notes du 14 au soir : en noir et blanc la carte a « perdu toute sa vitalite »
// (Urrikki, 2). Le papier devient bleu cyan fluo : couleur franche, pas de
// jaune, et le duo cyan et rose des affiches punk avec la bande du nom.
// Puis acceptee 5/4 : chaque joueur choisit son papier (fanzinePaper.ts, depuis
// la fiche d'une carte Fanzine) ; jaune par defaut pour Urrikki, blanc pour Sigeir.
// Animation : a l'apparition la photocopie sort de haut en bas, puis les
// papiers se collent un a un ; toutes les 6 s les lettres sautillent en
// image par image. Un reflet suit la souris sur le papier.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Fibres et grain du papier */
const PAPER = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' seed='21' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.28  0 0 0 0 0.1  0 0 0 0.9 -0.32'/></filter><rect width='150' height='150' filter='url(#n)'/></svg>`,
);

/** Poussiere de toner : points noirs semes, plus serres sur les bords (masque CSS) */
const DUST = (() => {
  const r = rng(808);
  let s = "";
  for (let i = 0; i < 260; i++) {
    const [x, y, k] = [r() * 220, r() * 307, 0.25 + r() ** 3 * 1.4];
    s += `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${k.toFixed(2)}'/>`;
  }
  for (let i = 0; i < 16; i++) {
    const [x, y, a] = [r() * 220, r() * 307, r() * 3.1];
    const [dx, dy] = [Math.cos(a) * (3 + r() * 9), Math.sin(a) * (3 + r() * 9)];
    s += `<path d='M${x.toFixed(1)} ${y.toFixed(1)} l${dx.toFixed(1)} ${dy.toFixed(1)}' stroke='#111' stroke-width='${(0.3 + r() * 0.5).toFixed(2)}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' fill='#111'>${s}</svg>`);
})();

/** Polices des lettres decoupees, et couples fond / encre */
const FONTS = [
  "'Bangers', cursive",
  "'Abril Fatface', serif",
  "'Special Elite', monospace",
  "'Permanent Marker', cursive",
  "'Playfair Display', serif",
  "'Saira Stencil One', sans-serif",
  "'Limelight', serif",
  "'Bodoni Moda', serif",
  "'Bricolage Grotesque', sans-serif",
  "'Cinzel', serif",
];
const SWATCHES = [
  ["#ffffff", "#111111"],
  ["#111111", "#ffffff"],
  ["#f5e400", "#111111"],
  ["#ece4d0", "#c41a1a"],
  ["#1a3ccf", "#ffffff"],
  ["#ffffff", "#e0157a"],
  ["#c41a1a", "#ffffff"],
];

/** Une lettre de lettre anonyme : police, couleurs, angle, decoupe irreguliere */
function letters(name: string, seed: number) {
  const r = rng(seed ^ 0x5bd1e995);
  return [...name].map((ch) => {
    if (ch === " ") return { ch, space: true as const };
    const [bg, fg] = SWATCHES[Math.floor(r() * SWATCHES.length)];
    const cut = Array.from({ length: 4 }, () => (r() * 9).toFixed(1));
    return {
      ch,
      space: false as const,
      font: FONTS[Math.floor(r() * FONTS.length)],
      bg,
      fg,
      rot: (r() - 0.5) * 16,
      scale: 0.88 + r() * 0.3,
      up: r() < 0.5,
      clip: `polygon(${cut[0]}% 0, 100% ${cut[1]}%, ${100 - Number(cut[2])}% 100%, 0 ${100 - Number(cut[3])}%)`,
    };
  });
}

export function FanzineDefs(): ReactElement {
  return (
    <>
      {/* Photocopie : luminance + grain de toner leger, puis quatre niveaux de gris */}
      <filter id="fz-xerox" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l" />
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="saturate" values="0" result="g" />
        <feComposite in="l" in2="g" operator="arithmetic" k2="1.1" k3="0.16" k4="-0.06" />
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="0.04 0.4 0.72 1" />
          <feFuncG type="discrete" tableValues="0.04 0.4 0.72 1" />
          <feFuncB type="discrete" tableValues="0.04 0.4 0.72 1" />
        </feComponentTransfer>
      </filter>
    </>
  );
}

export function Fanzine({ card, day, seed }: P) {
  const name = card.name.length > 22 ? card.name.slice(0, 21) + "…" : card.name;
  const size = Math.max(0.92, Math.min(1.9, 17 / Math.max(name.length, 1)));
  return (
    <div className="sk sk-fz" style={{ "--fz-paper": PAPER } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="fz-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="fz-marks" />
      <i className="fz-dust" style={{ backgroundImage: DUST }} />
      <i className="fz-staple fz-staple-a" />
      <i className="fz-staple fz-staple-b" />
      <div className="fz-rank">
        {rankTxt(card.rank)} <small>n°{day}</small>
      </div>
      <div className="fz-strip">
        <div className="fz-name" style={{ fontSize: `${size}em` }} aria-label={card.name}>
          {letters(name, seed).map((l, i) =>
            l.space ? (
              <i key={i} className="fz-gap" />
            ) : (
              <span
                key={i}
                className="fz-l"
                aria-hidden
                style={
                  {
                    fontFamily: l.font,
                    background: l.bg,
                    color: l.fg,
                    rotate: `${l.rot}deg`,
                    fontSize: `${l.scale}em`,
                    textTransform: l.up ? "uppercase" : "none",
                    clipPath: l.clip,
                    animationDelay: `${2 + i * 0.05}s`,
                  } as CSSProperties
                }
              >
                {l.ch}
              </span>
            ),
          )}
        </div>
      </div>
      <div className="fz-label fr-line">{card.anime || "—"}</div>
      <i className="fz-tape fz-tape-a" />
      <i className="fz-tape fz-tape-b" />
    </div>
  );
}
